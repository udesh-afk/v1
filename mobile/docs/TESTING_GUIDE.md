# 🧪 Comprehensive Testing Guide for MAP-HMS Mobile

## Why In-Depth Testing Matters

### **Business Context**
MAP-HMS is a hostel management system handling:
- 💰 **Financial transactions** (Razorpay payments)
- 🔐 **Security-critical operations** (gate entry/exit, QR codes)
- 🏥 **Sensitive data** (medical records, PII)
- 👥 **Multi-tenant architecture** (data isolation critical)
- 📱 **7+ user roles** (complex permission matrix)

**A single bug can result in:**
- Financial loss
- Security breaches
- Privacy violations
- Regulatory non-compliance
- Physical security issues

---

## 📋 Testing Pyramid for MAP-HMS

```
           /\
          /E2E\         10% - Critical user flows
         /------\
        /        \
       / Integration \   20% - API + State + Navigation
      /--------------\
     /                \
    /   Unit Tests     \  70% - Components + Logic + Utils
   /--------------------\
```

### **1. Unit Tests (70%)**
- Individual components
- Utility functions
- Business logic
- State management (Zustand stores)
- Services (API clients, Razorpay, QR, Camera)

### **2. Integration Tests (20%)**
- Component + API interaction
- Navigation flows
- State updates across screens
- Permission + Auth flows
- Offline queue behavior

### **3. E2E Tests (10%)**
- Critical business flows
- Multi-screen workflows
- Payment end-to-end
- Gate entry/exit complete flow

---

## 🎯 Test Coverage Requirements

Based on `.cursorrules`:
> "Every change must include or update tests. No feature without tests."

### **Minimum Coverage Targets**
- **Unit Tests:** 80%+ coverage
- **Integration Tests:** 60%+ coverage
- **E2E Tests:** 100% of critical flows

### **Critical Flows (Must Have E2E Tests)**
1. ✅ Student registration + OTP verification
2. ✅ Login + token refresh
3. ✅ Payment creation + Razorpay success
4. ✅ Gate exit + QR scan
5. ✅ R&M request with photo upload
6. ✅ Out-pass approval workflow (step-up OTP)
7. ✅ Attendance marking (offline → sync)
8. ✅ Leave application + approval

---

## 🛠️ Testing Stack

```json
{
  "unit": "Jest + React Native Testing Library",
  "e2e": "Detox (recommended) or Maestro",
  "mocking": "jest.mock() + MSW for API",
  "coverage": "jest --coverage",
  "ci": "GitHub Actions"
}
```

### **Key Dependencies**
```json
{
  "@testing-library/react-native": "^12.x",
  "@testing-library/jest-native": "^5.x",
  "jest": "^29.x",
  "detox": "^20.x" // for E2E
}
```

---

## 📝 What to Test (Comprehensive Checklist)

### **✅ 1. Rendering & UI State**
```typescript
it('should render all essential UI elements', () => {
  render(<PaymentScreen />);
  
  expect(screen.getByText(/payment/i)).toBeTruthy();
  expect(screen.getByPlaceholderText(/amount/i)).toBeTruthy();
  expect(screen.getByText(/pay now/i)).toBeTruthy();
});
```

**Why:** Ensures UI is visible and correct for users.

---

### **✅ 2. User Interactions**
```typescript
it('should allow user to enter amount', () => {
  render(<PaymentScreen />);
  
  const amountInput = screen.getByPlaceholderText(/amount/i);
  fireEvent.changeText(amountInput, '1000');
  
  expect(amountInput.props.value).toBe('1000');
});
```

**Why:** Verifies user can interact with the app correctly.

---

### **✅ 3. Form Validation**
```typescript
it('should show error for invalid amount', async () => {
  render(<PaymentScreen />);
  
  const submitButton = screen.getByText(/pay now/i);
  fireEvent.press(submitButton);
  
  await waitFor(() => {
    expect(Alert.alert).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringMatching(/amount.*required/i)
    );
  });
});
```

**Why:** Prevents invalid data submission, reduces backend errors.

**Critical Validations:**
- ❌ Empty fields
- ❌ Invalid formats (email, phone, amount)
- ❌ Min/max constraints
- ❌ Special character injection (XSS)
- ✅ Valid input acceptance

---

### **✅ 4. API Integration**
```typescript
it('should call API with correct parameters', async () => {
  const mockApi = jest.spyOn(api, 'post').mockResolvedValue({
    data: { order_id: 'order_123' }
  });
  
  render(<PaymentScreen />);
  
  // ... fill form and submit
  
  await waitFor(() => {
    expect(mockApi).toHaveBeenCalledWith('/payments/create-order', {
      amount: 1000,
      description: 'Test',
      tenant_id: 'tenant-1', // CRITICAL: tenant isolation
      student_id: '123',
    });
  });
});
```

**Why:** Verifies correct data sent to backend, ensures tenant isolation.

**Must Test:**
- ✅ Correct endpoint called
- ✅ Correct HTTP method (GET/POST/PUT/DELETE)
- ✅ Auth token included in headers
- ✅ Tenant ID included (for multi-tenancy)
- ✅ Request body matches API spec
- ✅ Response handled correctly

---

### **✅ 5. Error Handling**
```typescript
it('should handle network errors gracefully', async () => {
  jest.spyOn(api, 'post').mockRejectedValue({
    message: 'Network request failed'
  });
  
  render(<PaymentScreen />);
  
  // ... submit form
  
  await waitFor(() => {
    expect(Alert.alert).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringMatching(/network|connection/i)
    );
  });
});
```

**Why:** Prevents app crashes, improves user experience.

**Error Scenarios:**
- ❌ Network failures
- ❌ 401 Unauthorized (token expired)
- ❌ 403 Forbidden (insufficient permissions)
- ❌ 404 Not Found
- ❌ 422 Validation errors
- ❌ 500 Server errors
- ❌ Timeout errors
- ❌ Payment cancellation
- ❌ Payment failure

---

### **✅ 6. Loading States**
```typescript
it('should show loading indicator during API call', async () => {
  jest.spyOn(api, 'post').mockImplementation(
    () => new Promise(resolve => setTimeout(resolve, 1000))
  );
  
  render(<PaymentScreen />);
  
  // ... submit form
  
  expect(screen.getByTestId('loading-indicator')).toBeTruthy();
  
  await waitFor(() => {
    expect(screen.queryByTestId('loading-indicator')).toBeNull();
  });
});
```

**Why:** Improves UX, prevents double submissions.

**Must Test:**
- ✅ Loading indicator shown
- ✅ Button disabled during loading
- ✅ Form inputs disabled during loading
- ✅ Loading state cleared after success/error

---

### **✅ 7. Security**
```typescript
it('should not proceed without valid auth token', async () => {
  useAuthStore.mockReturnValue({ user: null, token: null });
  
  render(<PaymentScreen />);
  
  const submitButton = screen.getByText(/pay now/i);
  fireEvent.press(submitButton);
  
  await waitFor(() => {
    expect(Alert.alert).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringMatching(/login|authentication/i)
    );
  });
  
  expect(api.post).not.toHaveBeenCalled();
});
```

**Why:** Prevents unauthorized access, ensures MASVS compliance.

**Security Tests:**
- ✅ Auth token required
- ✅ Tenant ID isolation (can't access other tenant's data)
- ✅ Role-based access control (students can't access warden screens)
- ✅ Input sanitization (no XSS, SQL injection)
- ✅ Sensitive data encrypted (tokens in Keychain, not AsyncStorage)
- ✅ PII not logged
- ✅ Step-up OTP for critical actions
- ✅ Screenshot blocking on sensitive screens

---

### **✅ 8. Accessibility (a11y)**
```typescript
it('should have proper accessibility labels', () => {
  render(<PaymentScreen />);
  
  const amountInput = screen.getByPlaceholderText(/amount/i);
  const submitButton = screen.getByText(/pay now/i);
  
  expect(amountInput.props.accessibilityLabel).toBe('Payment amount');
  expect(submitButton.props.accessibilityLabel).toBe('Submit payment');
});
```

**Why:** Ensures app is usable by people with disabilities.

**a11y Requirements:**
- ✅ All interactive elements have `accessibilityLabel`
- ✅ Error messages announced to screen readers (`accessibilityLiveRegion`)
- ✅ Touch targets ≥44px (PRD requirement)
- ✅ Color contrast ratio ≥4.5:1
- ✅ Keyboard navigation support

---

### **✅ 9. Edge Cases**
```typescript
it('should handle rapid consecutive submissions', async () => {
  const mockApi = jest.spyOn(api, 'post').mockResolvedValue({});
  
  render(<PaymentScreen />);
  
  const submitButton = screen.getByText(/pay now/i);
  
  // Rapid fire 3 clicks
  fireEvent.press(submitButton);
  fireEvent.press(submitButton);
  fireEvent.press(submitButton);
  
  await waitFor(() => {
    expect(mockApi).toHaveBeenCalledTimes(1); // Debounced
  });
});
```

**Why:** Prevents duplicate submissions, race conditions.

**Edge Cases:**
- ✅ Rapid button clicks (debouncing)
- ✅ Very large numbers (amount formatting)
- ✅ Decimal inputs (1000.50)
- ✅ Special characters in text fields
- ✅ Empty responses from API
- ✅ Screen rotation (state persistence)
- ✅ App backgrounded during API call
- ✅ Memory leaks (cleanup on unmount)

---

### **✅ 10. Offline Behavior**
```typescript
it('should queue request when offline', async () => {
  NetInfo.fetch.mockResolvedValue({
    isConnected: false,
    isInternetReachable: false,
  });
  
  render(<PaymentScreen />);
  
  // ... submit form
  
  await waitFor(() => {
    expect(screen.getByText(/queued for sync/i)).toBeTruthy();
  });
  
  expect(offlineQueue.add).toHaveBeenCalled();
});
```

**Why:** `app.config.json` has `offline_support: true` - critical for Guard/Warden apps.

**Offline Tests:**
- ✅ Detect offline state
- ✅ Queue mutations (POST/PUT/DELETE)
- ✅ Show "Pending Sync: N" banner
- ✅ Retry on reconnection
- ✅ Handle conflicts (timestamp comparison)
- ✅ Cached data shown (stale-while-revalidate)

---

### **✅ 11. Navigation**
```typescript
it('should navigate to payment history after success', async () => {
  const mockNavigate = jest.fn();
  
  render(<PaymentScreen navigation={{ navigate: mockNavigate }} />);
  
  // ... submit payment successfully
  
  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('PaymentHistory');
  });
});
```

**Why:** Ensures correct screen flow.

**Navigation Tests:**
- ✅ Navigate to next screen on success
- ✅ Go back on cancel
- ✅ Deep linking works (push notifications)
- ✅ Params passed correctly
- ✅ Tab navigation preserves state
- ✅ Back button confirmation (unsaved changes)

---

### **✅ 12. State Management (Zustand)**
```typescript
it('should update auth store on login', async () => {
  const { result } = renderHook(() => useAuthStore());
  
  await act(async () => {
    await result.current.login('student@test.com', '123456');
  });
  
  expect(result.current.token).toBeTruthy();
  expect(result.current.user).toEqual(
    expect.objectContaining({ email: 'student@test.com' })
  );
});
```

**Why:** Ensures state changes propagate correctly.

**State Tests:**
- ✅ Initial state correct
- ✅ Actions update state
- ✅ State persists (Zustand persist middleware)
- ✅ State cleared on logout
- ✅ Optimistic updates work
- ✅ State rollback on error

---

## 🔬 Test Examples by Module

### **1. Authentication (P1 - Critical)**

```typescript
describe('AuthStore', () => {
  it('should store token securely in Keychain', async () => {
    const { result } = renderHook(() => useAuthStore());
    
    await act(async () => {
      await result.current.login('test@example.com', 'password');
    });
    
    // Token should NOT be in AsyncStorage
    const asyncToken = await AsyncStorage.getItem('auth_token');
    expect(asyncToken).toBeNull();
    
    // Token should be in Keychain
    const keychainToken = await SecureStorage.getToken();
    expect(keychainToken).toBeTruthy();
  });

  it('should refresh token before expiry', async () => {
    jest.useFakeTimers();
    
    const { result } = renderHook(() => useAuthStore());
    await result.current.login('test@example.com', 'password');
    
    // Fast-forward to 5 minutes before expiry
    jest.advanceTimersByTime(55 * 60 * 1000); // 55 mins
    
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/auth/refresh');
    });
    
    jest.useRealTimers();
  });

  it('should logout on 401 Unauthorized', async () => {
    const { result } = renderHook(() => useAuthStore());
    await result.current.login('test@example.com', 'password');
    
    // Simulate expired token
    jest.spyOn(api, 'get').mockRejectedValue({ status: 401 });
    
    await result.current.fetchUserProfile();
    
    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
  });
});
```

---

### **2. Payments (P1 - Critical)**

```typescript
describe('RazorpayService', () => {
  it('should create order with correct tenant isolation', async () => {
    const mockApi = jest.spyOn(api, 'post').mockResolvedValue({
      data: { id: 'order_123', amount: 100000, currency: 'INR' }
    });
    
    await RazorpayService.initiatePayment(1000, 'Hostel Fees', 'student-123');
    
    expect(mockApi).toHaveBeenCalledWith('/payments/create-order', {
      amount: 100000, // Converted to paise
      description: 'Hostel Fees',
      student_id: 'student-123',
      // Should include tenant_id from auth context
    });
  });

  it('should verify payment signature on success', async () => {
    const mockVerify = jest.spyOn(api, 'post').mockResolvedValue({
      data: { verified: true }
    });
    
    const paymentResponse = {
      razorpay_payment_id: 'pay_123',
      razorpay_order_id: 'order_123',
      razorpay_signature: 'sig_abc',
    };
    
    await RazorpayService.verifyPayment(paymentResponse);
    
    expect(mockVerify).toHaveBeenCalledWith('/payments/verify', paymentResponse);
  });

  it('should handle payment timeout (30s)', async () => {
    jest.useFakeTimers();
    
    const promise = RazorpayService.initiatePayment(1000, 'Test', 'student-123');
    
    jest.advanceTimersByTime(30000); // 30 seconds
    
    await expect(promise).rejects.toThrow(/timeout/i);
    
    jest.useRealTimers();
  });
});
```

---

### **3. QR Code Scanning (P1 - Critical)**

```typescript
describe('QRScannerService', () => {
  it('should request camera permission', async () => {
    const mockRequest = jest.spyOn(PermissionsAndroid, 'request')
      .mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
    
    const granted = await qrScannerService.requestCameraPermission();
    
    expect(granted).toBe(true);
    expect(mockRequest).toHaveBeenCalledWith(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      expect.any(Object)
    );
  });

  it('should parse valid student QR code', () => {
    const qrData = JSON.stringify({
      type: 'student_id',
      student_uid: 'STU-2024-001',
      expiry: Date.now() + 60000, // 1 minute from now
      tenant_id: 'tenant-1',
    });
    
    const parsed = qrScannerService.parseStudentQR(qrData);
    
    expect(parsed).toEqual({
      student_uid: 'STU-2024-001',
      expiry: expect.any(Number),
    });
  });

  it('should reject expired QR code', () => {
    const expiredQR = JSON.stringify({
      type: 'student_id',
      student_uid: 'STU-2024-001',
      expiry: Date.now() - 1000, // 1 second ago
    });
    
    const parsed = qrScannerService.parseStudentQR(expiredQR);
    const isValid = qrScannerService.isQRValid(parsed);
    
    expect(isValid).toBe(false);
  });

  it('should reject QR code from different tenant', () => {
    const qrData = JSON.stringify({
      type: 'student_id',
      student_uid: 'STU-2024-001',
      expiry: Date.now() + 60000,
      tenant_id: 'tenant-2', // Different tenant!
    });
    
    useAuthStore.mockReturnValue({
      user: { tenant_id: 'tenant-1' },
      token: 'valid-token',
    });
    
    const parsed = qrScannerService.parseStudentQR(qrData);
    
    expect(parsed).toBeNull(); // Rejected
  });
});
```

---

### **4. Camera & Photo Upload (P1 - Critical)**

```typescript
describe('CameraService', () => {
  it('should capture photo with correct settings', async () => {
    const mockLaunchCamera = jest.fn((options, callback) => {
      callback({
        assets: [{
          uri: 'file:///path/to/photo.jpg',
          width: 1024,
          height: 1024,
          fileSize: 500000,
        }]
      });
    });
    
    launchCamera.mockImplementation(mockLaunchCamera);
    
    const photo = await CameraService.takePhoto();
    
    expect(mockLaunchCamera).toHaveBeenCalledWith(
      expect.objectContaining({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
        includeBase64: false, // IMPORTANT: No base64 (security rule)
      }),
      expect.any(Function)
    );
    
    expect(photo).toEqual(
      expect.objectContaining({ uri: expect.stringContaining('file://') })
    );
  });

  it('should upload photo to S3 with presigned URL', async () => {
    const mockGetPresignedUrl = jest.spyOn(api, 'post').mockResolvedValue({
      data: {
        presigned_url: 'https://s3.amazonaws.com/bucket/photo.jpg?signature=abc',
        file_key: 'uploads/2024/01/photo.jpg',
      }
    });
    
    const mockUpload = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
    } as Response);
    
    const photo = { uri: 'file:///path/to/photo.jpg' };
    const uploaded = await CameraService.uploadPhoto(photo);
    
    expect(mockGetPresignedUrl).toHaveBeenCalledWith('/attachments/presigned-url', {
      filename: expect.stringMatching(/\.jpg$/),
      content_type: 'image/jpeg',
    });
    
    expect(mockUpload).toHaveBeenCalledWith(
      expect.stringContaining('s3.amazonaws.com'),
      expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'image/jpeg' },
        body: expect.any(Blob),
      })
    );
    
    expect(uploaded).toEqual({
      file_key: 'uploads/2024/01/photo.jpg',
      url: expect.stringContaining('s3.amazonaws.com'),
    });
  });

  it('should reject photos exceeding size limit', async () => {
    const mockLaunchCamera = jest.fn((options, callback) => {
      callback({
        assets: [{
          uri: 'file:///path/to/photo.jpg',
          fileSize: 10 * 1024 * 1024, // 10MB (exceeds 5MB limit)
        }]
      });
    });
    
    launchCamera.mockImplementation(mockLaunchCamera);
    
    await expect(CameraService.takePhoto()).rejects.toThrow(/size limit/i);
  });
});
```

---

### **5. Offline Queue (P1 - Critical)**

```typescript
describe('OfflineQueue', () => {
  it('should queue mutation when offline', async () => {
    NetInfo.fetch.mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });
    
    const mutation = {
      method: 'POST',
      url: '/attendance/mark',
      body: { student_id: '123', status: 'present' },
    };
    
    await offlineQueue.add(mutation);
    
    const pending = await offlineQueue.getPending();
    expect(pending).toHaveLength(1);
    expect(pending[0]).toMatchObject(mutation);
  });

  it('should sync queue when connection restored', async () => {
    // Add mutation to queue
    await offlineQueue.add({
      method: 'POST',
      url: '/attendance/mark',
      body: { student_id: '123', status: 'present' },
    });
    
    // Go back online
    NetInfo.fetch.mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });
    
    const mockApi = jest.spyOn(api, 'post').mockResolvedValue({ data: {} });
    
    await offlineQueue.sync();
    
    expect(mockApi).toHaveBeenCalledWith('/attendance/mark', {
      student_id: '123',
      status: 'present',
    });
    
    const pending = await offlineQueue.getPending();
    expect(pending).toHaveLength(0); // Queue cleared
  });

  it('should show pending count banner', async () => {
    await offlineQueue.add({ method: 'POST', url: '/test', body: {} });
    await offlineQueue.add({ method: 'POST', url: '/test2', body: {} });
    
    render(<App />);
    
    expect(screen.getByText(/pending sync: 2/i)).toBeTruthy();
  });
});
```

---

## 🎭 Mocking Strategies

### **1. Native Modules**

```typescript
// jest.setup.js
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve()),
  getGenericPassword: jest.fn(() => Promise.resolve({ password: 'token' })),
  resetGenericPassword: jest.fn(() => Promise.resolve()),
}));

jest.mock('@react-native-firebase/messaging', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    getToken: jest.fn(() => Promise.resolve('fcm-token')),
    onMessage: jest.fn(() => jest.fn()),
    onNotificationOpenedApp: jest.fn(() => jest.fn()),
    requestPermission: jest.fn(() => Promise.resolve(1)),
  })),
}));

jest.mock('react-native-razorpay', () => ({
  open: jest.fn(() => Promise.resolve({
    razorpay_payment_id: 'pay_mock',
    razorpay_order_id: 'order_mock',
  })),
}));
```

---

### **2. API Calls (MSW - Mock Service Worker)**

```typescript
// __tests__/mocks/handlers.ts
import { rest } from 'msw';

export const handlers = [
  rest.post('*/auth/login', (req, res, ctx) => {
    const { email, password } = req.body;
    
    if (email === 'test@example.com' && password === 'password') {
      return res(
        ctx.status(200),
        ctx.json({
          token: 'mock-token',
          user: { id: '123', email, role: 'Student' },
        })
      );
    }
    
    return res(
      ctx.status(401),
      ctx.json({ message: 'Invalid credentials' })
    );
  }),
  
  rest.get('*/auth/me', (req, res, ctx) => {
    const authHeader = req.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res(ctx.status(401), ctx.json({ message: 'Unauthorized' }));
    }
    
    return res(
      ctx.status(200),
      ctx.json({
        id: '123',
        email: 'test@example.com',
        role: 'Student',
        tenant_id: 'tenant-1',
      })
    );
  }),
  
  rest.post('*/payments/create-order', (req, res, ctx) => {
    const { amount, description } = req.body;
    
    return res(
      ctx.status(200),
      ctx.json({
        id: 'order_mock_123',
        amount: amount * 100, // paise
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      })
    );
  }),
];

// __tests__/setup-msw.ts
import { setupServer } from 'msw/node';
import { handlers } from './mocks/handlers';

export const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

---

## 🚀 Running Tests

### **Unit Tests**
```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific file
npm test -- PaymentScreen.test.tsx

# Watch mode
npm test -- --watch

# Update snapshots
npm test -- -u
```

### **E2E Tests (Detox)**
```bash
# Build app
npm run detox:build:ios

# Run tests
npm run detox:test:ios

# Run specific test
npm run detox:test:ios -f "Login Flow"
```

---

## 📊 Coverage Reports

```bash
# Generate coverage report
npm test -- --coverage

# Open HTML report
open coverage/lcov-report/index.html
```

### **Coverage Thresholds (jest.config.js)**
```javascript
module.exports = {
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    './src/services/': {
      branches: 90, // Critical business logic
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};
```

---

## 🔄 CI/CD Integration

### **GitHub Actions (.github/workflows/mobile-tests.yml)**
```yaml
name: Mobile Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: cd mobile && npm ci
      
      - name: Run linter
        run: cd mobile && npm run lint
      
      - name: Run type check
        run: cd mobile && npm run tsc
      
      - name: Run tests
        run: cd mobile && npm test -- --coverage
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          directory: ./mobile/coverage
      
      - name: Fail if coverage below 80%
        run: |
          if [ $(jq '.total.lines.pct < 80' mobile/coverage/coverage-summary.json) == "true" ]; then
            echo "Coverage below 80%"
            exit 1
          fi
```

---

## 🎯 Test-Driven Development (TDD) Workflow

### **Red → Green → Refactor**

1. **Red:** Write failing test first
```typescript
it('should create payment order', async () => {
  const order = await RazorpayService.createOrder(1000, 'Test');
  expect(order.id).toBeTruthy();
});
```

2. **Green:** Implement minimum code to pass
```typescript
export const RazorpayService = {
  async createOrder(amount, description) {
    const response = await api.post('/payments/create-order', { amount, description });
    return response.data;
  },
};
```

3. **Refactor:** Improve code quality
```typescript
export const RazorpayService = {
  async createOrder(amount: number, description: string): Promise<Order> {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    
    try {
      const response = await api.post<OrderResponse>('/payments/create-order', {
        amount: amount * 100, // Convert to paise
        currency: 'INR',
        description,
        receipt: `receipt_${Date.now()}`,
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw new Error('Payment order creation failed');
    }
  },
};
```

---

## 📚 Best Practices

### **1. Test Naming**
```typescript
// ✅ GOOD: Descriptive, behavior-focused
it('should show error when amount is negative', () => {});

// ❌ BAD: Implementation-focused
it('validateAmount() returns false', () => {});
```

### **2. Arrange-Act-Assert (AAA) Pattern**
```typescript
it('should mark student as present', async () => {
  // ARRANGE
  const studentId = '123';
  const mockApi = jest.spyOn(api, 'post').mockResolvedValue({});
  
  // ACT
  await markAttendance(studentId, 'present');
  
  // ASSERT
  expect(mockApi).toHaveBeenCalledWith('/attendance/mark', {
    student_id: studentId,
    status: 'present',
    timestamp: expect.any(Number),
  });
});
```

### **3. Test Isolation**
```typescript
// ✅ GOOD: Each test is independent
beforeEach(() => {
  jest.clearAllMocks();
  AsyncStorage.clear();
});

// ❌ BAD: Tests depend on each other
let token;
it('should login', async () => {
  token = await login(); // Global state!
});
it('should fetch profile', async () => {
  await fetchProfile(token); // Depends on previous test
});
```

### **4. Avoid Implementation Details**
```typescript
// ✅ GOOD: Test behavior
it('should show success message after payment', async () => {
  render(<PaymentScreen />);
  // ... submit payment
  expect(screen.getByText(/payment successful/i)).toBeTruthy();
});

// ❌ BAD: Test implementation
it('should set paymentSuccess state to true', async () => {
  const { result } = renderHook(() => useState(false));
  // ... internal state testing
  expect(result.current[0]).toBe(true);
});
```

### **5. Mock Only External Dependencies**
```typescript
// ✅ GOOD: Mock API, native modules, third-party libraries
jest.mock('axios');
jest.mock('react-native-razorpay');

// ❌ BAD: Mock your own code
jest.mock('../utils/formatCurrency'); // Test this directly instead
```

---

## 📈 Test Metrics Dashboard

### **What to Track**
- ✅ Total tests: 150+
- ✅ Coverage: 80%+
- ✅ Test execution time: <2 minutes
- ✅ Flaky tests: 0
- ✅ Failing tests: 0

### **Tools**
- **Jest Coverage Report:** `npm test -- --coverage`
- **Codecov:** Visual coverage tracking
- **GitHub Actions:** CI/CD badges in README

---

## 🎓 Learning Resources

- [Testing Library Docs](https://callstack.github.io/react-native-testing-library/)
- [Jest Documentation](https://jestjs.io/)
- [Detox E2E Testing](https://wix.github.io/Detox/)
- [Kent C. Dodds - Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## 🚨 Common Pitfalls

### **1. Testing Implementation Details**
```typescript
// ❌ BAD
expect(component.state.isLoading).toBe(true);

// ✅ GOOD
expect(screen.getByTestId('loading-indicator')).toBeTruthy();
```

### **2. Not Cleaning Up**
```typescript
// ❌ BAD
it('test 1', () => {
  render(<Component />);
  // No cleanup
});

// ✅ GOOD
afterEach(() => {
  cleanup(); // Automatically done by @testing-library/react-native
  jest.clearAllMocks();
});
```

### **3. Ignoring Async Operations**
```typescript
// ❌ BAD
it('should fetch data', () => {
  render(<Component />);
  expect(screen.getByText('Data')).toBeTruthy(); // Fails!
});

// ✅ GOOD
it('should fetch data', async () => {
  render(<Component />);
  await waitFor(() => {
    expect(screen.getByText('Data')).toBeTruthy();
  });
});
```

---

## ✅ Checklist: Is Your Test Comprehensive?

- [ ] **Renders correctly:** All UI elements present?
- [ ] **User interactions work:** Buttons, inputs, gestures?
- [ ] **Validation works:** Invalid inputs rejected?
- [ ] **API integration:** Correct endpoint, params, headers?
- [ ] **Error handling:** Network errors, 4xx, 5xx responses?
- [ ] **Loading states:** Indicators shown/hidden correctly?
- [ ] **Security:** Auth required, tenant isolation, input sanitization?
- [ ] **Accessibility:** Labels, announcements, touch targets?
- [ ] **Edge cases:** Empty data, huge numbers, rapid clicks?
- [ ] **Offline:** Queue mutations, show sync status?
- [ ] **Navigation:** Correct screen transitions?
- [ ] **State management:** Updates propagate correctly?
- [ ] **Performance:** No memory leaks, fast render times?

---

## 🎯 Summary

**In-depth testing for MAP-HMS Mobile is critical because:**
1. **Financial transactions** (payments) require correctness
2. **Security operations** (gate access, QR codes) require reliability
3. **Sensitive data** (medical records, PII) requires privacy
4. **Multi-tenancy** requires isolation
5. **7+ roles** require permission accuracy
6. **Offline support** requires sync correctness
7. **MASVS compliance** requires test evidence
8. **Production readiness** requires confidence

**Test comprehensively. Test early. Test often.**

---

**Next Steps:**
1. Run existing test suite: `cd mobile && npm test`
2. Add missing tests per this guide
3. Set up CI/CD with coverage thresholds
4. Aim for 80%+ coverage before UAT
5. Write E2E tests for critical flows (Detox)

🚀 **Happy Testing!**


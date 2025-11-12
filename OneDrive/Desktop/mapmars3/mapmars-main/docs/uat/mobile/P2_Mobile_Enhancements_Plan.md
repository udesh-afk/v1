# P2 Mobile Enhancements Plan

**Date:** October 6, 2025  
**Status:** Ready for Implementation  
**Scope:** Production-niceties + reliability for mobile

## Goal

Enhance the P1 mobile implementation with production-ready features: offline support, push notifications, file attachments, and robust testing infrastructure.

## P2 Scope & Priority

| Item | Why it matters | Implementation Notes |
|------|----------------|---------------------|
| **Offline Queue** | Keeps flows working with spotty campus Wi-Fi | Background retry, idempotency keys |
| **Push Notifications (FCM)** | Real-time updates (ticket assigned/updated, approvals) | Token registration + topic/role fan-out |
| **Ticket Comment Attachments** | Students & supervisors share photos/videos | Presigned S3 upload, 10MB limit, virus scan stub |
| **RN Test Infrastructure** | Stabilize Jest + add Detox/Playwright e2e smoke | Mocks for NetInfo/AsyncStorage/Expo, basic e2e |
| **Guard Late-Return Edge Cases** | Accuracy near DST/offset edges | Normalize to Asia/Kolkata server-side |

## Implementation Plan

### 1. Offline Queue System

**Scope:**
- Student: `POST /api/v1/outpasses` (queue when offline; retry with backoff; idempotency-key header)
- Warden: `POST mark/submit` endpoints (same queue)
- Add tiny in-app "Outbox" banner + retry button

**Technical Approach:**
```typescript
// Store offline actions in AsyncStorage
interface OfflineAction {
  id: string;
  endpoint: string;
  method: string;
  payload: any;
  timestamp: number;
  retryCount: number;
  idempotencyKey: string;
}

// Retry with exponential backoff
const retryOfflineActions = async () => {
  const actions = await getOfflineActions();
  for (const action of actions) {
    try {
      await httpClient.request(action);
      await removeOfflineAction(action.id);
    } catch (error) {
      await incrementRetryCount(action.id);
    }
  }
};
```

**Tests:**
- Unit tests for queue operations
- Mock offline scenarios
- Verify deduplication with idempotency keys

### 2. Push Notifications (FCM)

**Scope:**
- Add device push token registration API call on login
- Subscribe supervisors to 'tickets' topic; warden to 'attendance'; student to 'outpass:<student_id>'
- Create Notifier abstraction; add stubs to TicketNotifier + OutPass approvals
- Add env-based toggle; if no FCM keys, no-op safely

**Technical Approach:**
```typescript
// Backend: Register device tokens
POST /api/v1/devices/push-token
{
  "token": "fcm_device_token",
  "platform": "ios|android",
  "topics": ["tickets", "attendance", "outpass:123"]
}

// Mobile: Register on login
const registerPushToken = async (token: string) => {
  await httpClient.post('/devices/push-token', {
    token,
    platform: Platform.OS,
    topics: getTopicsForRole(userRole)
  });
};
```

**Tests:**
- Service unit tests with mocked FCM client
- Integration tests for topic subscriptions

### 3. Ticket Comment Attachments

**Scope:**
- Backend: presigned S3 endpoints (`POST /tickets/{id}/attachments/presign`)
- Mobile: choose image → upload to presigned URL → POST comment with attachment key
- Enforce 10MB limit; validate mime; virus-scan stub hook

**Technical Approach:**
```typescript
// Backend: Generate presigned URL
POST /api/v1/tickets/{id}/attachments/presign
{
  "filename": "image.jpg",
  "mime_type": "image/jpeg",
  "size": 1024000
}

// Response
{
  "upload_url": "https://s3.amazonaws.com/presigned-url",
  "attachment_key": "tickets/123/attachments/uuid.jpg"
}

// Mobile: Upload flow
const uploadAttachment = async (file: File) => {
  const presignResponse = await getPresignedUrl(file);
  await uploadToS3(file, presignResponse.upload_url);
  return presignResponse.attachment_key;
};
```

**Tests:**
- API happy path + validation errors
- File size and MIME type validation
- S3 upload integration tests

### 4. RN Test Infrastructure

**Scope:**
- Fix Jest config; add mocks for NetInfo/AsyncStorage; add smoke tests for new flows
- Optional: Add Detox/Playwright e2e for login + one flow per role

**Technical Approach:**
```javascript
// jest.setup.js
import '@testing-library/react-native/extend-expect';
import 'react-native-gesture-handler/jestSetup';

// Mock native modules
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
}));
```

**Tests:**
- Unit tests for new stores and components
- E2E smoke tests for critical flows
- Mock offline scenarios

### 5. Guard Late-Return Edge Cases

**Scope:**
- Accuracy near DST/offset edges
- Normalize to Asia/Kolkata server-side

**Technical Approach:**
```php
// Backend: Robust timezone handling
public function calculateLateMinutes($outpass, $returnTime): int
{
    $timezone = 'Asia/Kolkata';
    $now = Carbon::now($timezone);
    $returnBy = Carbon::parse($outpass->valid_until)->setTimezone($timezone);
    
    // Handle DST transitions
    if ($now->isDST() !== $returnBy->isDST()) {
        // Adjust for DST difference
        $dstOffset = $now->getOffset() - $returnBy->getOffset();
        $returnBy->addSeconds($dstOffset);
    }
    
    return max(0, $now->diffInMinutes($returnBy, false));
}
```

## Acceptance Criteria

- `make demo` works unchanged
- New env flags documented; features no-op without keys
- Unit tests green for new modules; e2e optional
- UAT docs updated with new flows + curl samples

## Environment Configuration

```bash
# .env additions for P2
FCM_SERVER_KEY=your_fcm_server_key
FCM_PROJECT_ID=your_project_id
AWS_S3_BUCKET=map-hms-attachments
AWS_S3_REGION=ap-south-1
ENABLE_OFFLINE_QUEUE=true
ENABLE_PUSH_NOTIFICATIONS=true
ENABLE_FILE_ATTACHMENTS=true
```

## Implementation Timeline

1. **Week 1:** Offline queue system + tests
2. **Week 2:** Push notifications infrastructure
3. **Week 3:** File attachments + S3 integration
4. **Week 4:** Test infrastructure + edge case fixes

## Success Metrics

- **Offline Resilience:** 95% of actions retry successfully after network recovery
- **Push Delivery:** 90% notification delivery rate within 5 seconds
- **File Upload:** 99% success rate for files under 10MB
- **Test Coverage:** 80%+ unit test coverage for new modules
- **Performance:** No degradation in API response times

## Risk Mitigation

- **FCM Keys Missing:** Graceful degradation to polling
- **S3 Issues:** Fallback to local storage with sync
- **Network Edge Cases:** Robust retry logic with exponential backoff
- **Test Infrastructure:** Incremental rollout with rollback capability

---

**Next Steps:** Begin implementation with offline queue system as highest priority item.

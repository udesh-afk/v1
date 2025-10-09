# P2 Mobile Enhancements - Copy-Paste Cursor Prompt

Copy and paste this prompt into Cursor to begin P2 implementation:

---

**Implement P2 Mobile Enhancements for MAP-HMS with 4 workstreams:**

## 1) Offline Queue + Idempotency
- **Backend middleware** that accepts `Idempotency-Key` header and caches responses for 15 minutes
- **RN queue store** (AsyncStorage + NetInfo) that persists failed requests and retries with backoff
- **Outbox UI** banner that shows pending actions with manual retry button
- Always send `Idempotency-Key: <uuid-v4>` on queued writes

## 2) Push Notifications via FCM
- **Device token registration** endpoints (`POST /devices/push/register`, `DELETE /devices/push/{token}`)
- **Notify abstraction** (`PushNotifier` service) with `toUser()`, `toTopic()` methods
- **Topic model**: Supervisors → `tickets`, Warden → `attendance`, Student → `outpass:<student_id>`
- **No-op if disabled**: All features fail-safe when `FCM_ENABLED=false`

## 3) Ticket Comment Attachments
- **Presign S3** endpoint (`POST /tickets/{id}/attachments/presign`) with 10MB limit and MIME validation
- **Secure upload** flow: presign → upload to S3 → POST comment with `attachment_key`
- **Comment metadata**: Add `attachment_key`, `attachment_mime`, `attachment_size` to `ticket_comments`
- **Tenant-scoped** S3 prefix: `tenants/{tenant_id}/tickets/{ticket_id}/attachments/`

## 4) RN Test Infrastructure
- **Stable mocks** for AsyncStorage, NetInfo, react-native-reanimated, expo-notifications
- **Snapshot smokes** for 7 P1 screens + new P2 flows
- **One integration spec** for offline queue: offline → enqueue → online → flushed

## Rules:
- **Don't break P1 flows**; don't change existing contracts
- **All features guarded** by env flags and fail-safe when disabled
- **Add concise unit tests** where applicable; keep e2e optional
- **Update docs**: add curl smokes, env keys, troubleshooting

## Deliver:
- **Small commits** with clear messages
- **Final summary** of what was implemented
- **Test commands** for validation

## Ready-to-use code blocks:
See `docs/uat/mobile/P2_Implementation_Kit.md` for complete implementation code including:
- IdempotencyMiddleware
- PushNotifier service
- DeviceController
- AttachmentController
- Mobile offline queue store
- Push notification service
- Jest mocks configuration

**Start with offline queue system (highest priority), then push notifications, then file attachments, then test infrastructure.**

---

# P2 Mobile Enhancements - Copy-Paste Implementation Prompt

Copy this prompt and paste it into Cursor to begin P2 implementation:

---

You are implementing P2 Mobile Enhancements for MAP-HMS.

**SCOPE** (deliver in small, tested slices; do not touch unrelated code):

## 1) Offline Queue System
- **Student:** `POST /api/v1/outpasses` (queue when offline; retry with backoff; idempotency-key header)
- **Warden:** `POST mark/submit` endpoints (same queue)
- Add a tiny in-app "Outbox" banner + retry button.
- **Tests:** unit for queue; mock offline; verify dedupe.

## 2) Push Notifications (FCM)
- Add device push token registration API call on login.
- Subscribe supervisors to 'tickets' topic; warden to 'attendance'; student to 'outpass:<student_id>'.
- Create Notifier abstraction; add stubs to TicketNotifier + OutPass approvals.
- Add env-based toggle; if no FCM keys, no-op safely.
- **Tests:** service unit tests with mocked FCM client.

## 3) Ticket Comment Attachments
- **Backend:** presigned S3 endpoints (`POST /tickets/{id}/attachments/presign`), file metadata on ticket_comments.
- **Mobile:** choose image → upload to presigned URL → POST comment with attachment key.
- Enforce 10MB limit; validate mime; virus-scan stub hook.
- **Tests:** API happy path + validation errors.

## 4) RN Test Infrastructure
- Fix Jest config; add mocks for NetInfo/AsyncStorage; add smoke tests for new flows.
- Optional: Add Detox/Playwright e2e for login + one flow per role.

## 5) Guard Late-Return Edge Cases
- Accuracy near DST/offset edges
- Normalize to Asia/Kolkata server-side

## ACCEPTANCE CRITERIA:
- `make demo` works unchanged
- New env flags documented; features no-op without keys
- Unit tests green for new modules; e2e optional
- UAT docs updated with new flows + curl samples

## OUTPUT:
Output concise commits and a final summary.

---

**Implementation Order:** Start with offline queue system (highest priority), then push notifications, then file attachments, then test infrastructure, finally edge case fixes.

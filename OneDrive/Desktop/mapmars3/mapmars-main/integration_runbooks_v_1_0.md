# IntegrationRunbooks_v1.0.md

**Release:** MAP‑HMS v1.0  
**Date:** 26‑Sep‑2025 (IST)  
**Audience:** Engineers/DevOps  
**Scope:** Razorpay (Orders + Webhooks), MSG91 (OTP + Alerts), SendGrid (transactional email), Firebase (FCM/APNs), S3 (uploads), AV Scan, Presigned URLs, DLT (SMS)

> This runbook gives **environment variables, onboarding steps, test procedures, sample payloads, and failure handling**. All callbacks must be **idempotent**.

---

## 0) Environment Variables (per env)
Create in AWS SSM/Secrets Manager and map via `.env`:

```
# Razorpay
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...

# MSG91
MSG91_API_KEY=...
MSG91_SENDER=MAPHST
MSG91_OTP_TEMPLATE_ID=...   # DLT template id for OTP
MSG91_ALERT_TEMPLATE_ID=... # DLT template id for decision/late return

# SendGrid
SENDGRID_API_KEY=...
SENDGRID_FROM=noreply@map-hostels.app
SENDGRID_DOMAIN=map-hostels.app

# Firebase (FCM)
FCM_SERVER_KEY=...
FCM_PROJECT_ID=...

# S3
FILES_S3_BUCKET=map-hms-<env>
FILES_S3_REGION=ap-south-1
S3_PRESIGN_EXPIRES=900   # seconds

# AV Scan (lambda or sidecar)
AVSCAN_ENDPOINT=https://avscan.<env>.internal/scan

# App
APP_URL=https://api.map-hostels.app
APP_ENV=staging|production
```

---

## 1) Razorpay — Orders & Webhooks

### 1.1 Purpose & Flow
- We **do not** run settlements; S3 = *Standard PG on MAP account* with **College as invoicing entity (offline)**.  
- Campus Manager creates **Payment Request** → Student starts checkout → API creates **Razorpay Order** (idempotent per request) → Razorpay **webhook** confirms `payment.captured` → Payment Request set to **Paid**.  
- **Mark‑as‑Paid** is non‑financial with evidence; independent of Razorpay.

### 1.2 API Contract
- **Create order**: `POST /payments/requests/{id}/razorpay/order`  
  - Header: `Idempotency-Key: <uuid>`  
  - Server puts attribution in `order.notes`: `{tenant_id, campus_id, student_id, payment_request_id}`.

### 1.3 Webhook Setup
- Endpoint: `POST {APP_URL}/v1/webhooks/razorpay`  
- Events to subscribe: `payment.captured`, `order.paid`, `payment.failed` (optional).  
- Secret: `RAZORPAY_WEBHOOK_SECRET`.

**Verify signature (Laravel/PHP):**
```php
function verifyRzpSignature(string $payload, string $signature): bool {
    $secret = env('RAZORPAY_WEBHOOK_SECRET');
    $computed = hash_hmac('sha256', $payload, $secret);
    return hash_equals($computed, $signature);
}
```

**Idempotency:**
- Store `event_id` from header/body in `WEBHOOK_LOG.event_id` (unique). Ignore duplicates.  
- Transition rules: only accept `Paid` if `payment.captured` for the **same order** and Payment Request is currently `Sent`.

**Replay test (curl):**
```bash
curl -X POST \
  -H 'Content-Type: application/json' \
  -H 'X-Razorpay-Signature: <computed>' \
  -d @rzp-payment-captured.json \
  https://api.map-hostels.app/v1/webhooks/razorpay
```

### 1.4 Sandbox / QA
- Use Razorpay **test mode** keys on Staging.  
- Create fake payment via Razorpay Checkout test card; verify webhook processes to `Paid`.

### 1.5 Monitoring & Alerts
- **CloudWatch metric filters**: signature failures, unknown event types, missing order notes.  
- **SLO:** webhook to state update ≤ 30s p95; error rate < 0.5%.

---

## 2) MSG91 — OTP & Limited Alerts

### 2.1 Policies
- Minimal SMS usage. Events: **OTP (login/step‑up)**, **Out‑Pass/Leave decision** (fallback), **Late return** (optional per tenant).  
- Everything else via **Push/Email**.

### 2.2 DLT Setup (India)
- Register Entity ID for `MAP-Hostels`.  
- Approve **two templates** (keep flexible variables):  
  - **OTP**: `Your MAP login code is {{code}}. It expires in 5 minutes.`  
  - **Decision/Late**: `Update: {{type}} {{status}} for {{student}} at {{time}}.`

### 2.3 OTP API (server‑generated code)
**Send (pseudo HTTP):**
```
POST https://api.msg91.com/api/v5/otp
Headers: authkey: {MSG91_API_KEY}
Body: { mobile: "+91XXXXXXXXXX", template_id: MSG91_OTP_TEMPLATE_ID, otp: "123456" }
```
**Verify (server):** We generate & store OTP hash; do **not** rely on provider verify API for security. Apply rate limits: sends/day, resend cooldown, wrong attempts lockout.

### 2.4 Transactional SMS (fallback)
**Send (example):**
```
POST https://api.msg91.com/api/v2/sendsms
Headers: authkey: {MSG91_API_KEY}
Body: {
  sender: "MAPHST",
  route: 4,
  sms: [{ message: "Update: Out‑Pass Approved for John 18:00.", to: ["91XXXXXXXXXX"] }]
}
```

### 2.5 Monitoring
- Store MSG91 callback (optional): `POST /v1/webhooks/msg91` to log delivery; failures < 10% over 10 min or alert.

---

## 3) SendGrid — Transactional Email

### 3.1 Domain & Authentication
- Add & verify `map-hostels.app` in SendGrid.  
- Enable **Domain Authentication** (DKIM) & **Link Branding**.  
- Set `FROM`: `noreply@map-hostels.app`.

### 3.2 Templates (recommended)
- **Notice** (title, content, link)  
- **Payment Request** (amount, due date, pay link)  
- **Export Ready** (download link, expiry)

### 3.3 API Use
```http
POST https://api.sendgrid.com/v3/mail/send
Authorization: Bearer {SENDGRID_API_KEY}
Content-Type: application/json

{
  "from": {"email": "noreply@map-hostels.app"},
  "personalizations": [{
    "to": [{"email": "user@example.com"}],
    "dynamic_template_data": {"title": "Notice", "content": "..."}
  }],
  "template_id": "d-<template-guid>"
}
```

### 3.4 Monitoring
- Capture 4xx/5xx; retries with backoff for 5xx; do not retry 4xx template errors.  
- SLO: email API success ≥ 99% over 10 min windows.

---

## 4) Firebase — Push (Android/iOS via FCM)

### 4.1 Setup
- Create Firebase project; add Android `app.map.hostels` and iOS bundle.  
- Configure APNs key in Firebase for iOS.  
- Store `FCM_SERVER_KEY` (v1 uses v1 HTTP endpoint or legacy; pick legacy for simplicity).

### 4.2 Token Handling
- On login: app registers token → API stores `(user_id, device_id, fcm_token, platform, last_seen)`; one active device per user (invalidate old).  
- On logout/rotate: delete old token.

### 4.3 Topics & Payloads
- Use **direct tokens** for transactional; optional tenant topic for broadcast (notices).  
- **Payload example:**
```json
{
  "to": "<device-token>",
  "notification": {"title": "Out‑Pass Approved", "body": "Valid till 21:30"},
  "data": {"type": "outpass", "id": "op_123"}
}
```

### 4.4 Delivery Expectations
- Aim ≥ 95% within 10 min. If Push fails, **do not** auto‑fallback to SMS except for critical alerts defined in policy.

---

## 5) S3 — Presigned Uploads & Access

### 5.1 Buckets & Folders
- Bucket per env: `map-hms-dev|staging|prod`.  
- Folders: `/tickets/`, `/checklists/`, `/receipts/`, `/notices/`, `/medical/`, `/exports/`.  
- Block public ACLs; bucket private; access via **presigned URLs** only.

### 5.2 Presign API
- `POST /uploads/presign` with `content_type` and `purpose`.  
- Server validates purpose; sets key prefix; returns `upload_url`, `file_url`, headers; expiry default 15 min (`S3_PRESIGN_EXPIRES`).

### 5.3 AV Scan & EXIF
- After client PUT, API triggers **AV scan** (Lambda/endpoint).  
- If **infected**, quarantine key and mark upload invalid.  
- Strip EXIF (server job) for images; keep only orientation.

---

## 6) Failure Handling & Retries

| Integration | Retry Policy | Idempotency Key | Notes |
|---|---|---|---|
| Razorpay Webhook | Provider retries; we must be idempotent | `WEBHOOK_LOG.event_id` unique | Signature verify → 401 on fail |
| Razorpay Order create | Client supplies `Idempotency-Key` | Header `Idempotency-Key` | 409 if already exists |
| MSG91 Send | 3× with exp backoff on 5xx | N/A | No retry on 4xx (template/account) |
| SendGrid | 3× on 5xx | N/A | Log 4xx and alert |
| FCM | 2× for HTTP 5xx | N/A | Drop if invalid token; clean token |
| S3 Upload | Client retries PUT; presign again if expired | N/A | Validate size & MIME pre‑sign |

---

## 7) Test Plans (per env)

### Staging Smoke
- Razorpay: create Payment Request → order → webhook → Paid.  
- MSG91: OTP deliver (masked test numbers) → verify; rate‑limit working.  
- SendGrid: send Notice → receives within 2 min.  
- FCM: send test push `/notifications/push/test` → receives; action deep‑links open.  
- S3: presign and upload image; AV scan passes; URL accessible via app; expires after 15 min.

### Failure Injection
- Webhook with wrong signature → rejected & logged.  
- Push to invalid token → token removed.  
- S3 upload wrong MIME → 415.  
- Razorpay duplicate webhook → dedup works.

---

## 8) Security Notes
- Secrets in **SSM/Secrets Manager**, never in repo.  
- Webhooks **HMAC verify** and **idempotent**.  
- Restrict presigned content types (images/PDF only); size ≤ 10 MB (photos), ≤ 5 MB (receipts).  
- PII never in message bodies beyond necessities; **Medical** never in notifications.

---

## 9) Rollout Checklist
- [ ] Keys present for all envs  
- [ ] DLT templates approved (OTP, Decision/Late)  
- [ ] Razorpay webhook pointing to Staging/Prod with secret set  
- [ ] Firebase APNs key uploaded (iOS)  
- [ ] SendGrid domain authenticated & templates live  
- [ ] S3 lifecycle rules active (attachments 1y → cold; exports 7d purge)  
- [ ] CloudWatch dashboards & alarms for integrations


# P2 + P3 Smoke Tests

## Quick Smoke Tests (Copy/Paste Ready)

### 1. Idempotency Test
```bash
# Get token first
TOKEN=$(curl -s -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"bcole@example.net","password":"demo123","device_name":"smoke-test"}' \
  http://localhost:8001/api/v1/auth/login | jq -r .data.token)

# Test idempotency with payments
KEY=$(uuidgen)
curl -s -H "Authorization: Bearer $TOKEN" -H "X-Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" -d '{"amount_paise":25000,"student_id":1,"mode":"upi"}' \
  http://localhost:8001/api/v1/payments | jq .

# Same request should be replayed
curl -s -H "Authorization: Bearer $TOKEN" -H "X-Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" -d '{"amount_paise":25000,"student_id":1,"mode":"upi"}' \
  http://localhost:8001/api/v1/payments -i | grep X-Idempotency-Replayed
```

### 2. Push Device Registration
```bash
curl -s -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"platform":"android","token":"demo-token-123"}' \
  http://localhost:8001/api/v1/devices/register | jq .
```

### 3. Attachment Presign (S3)
```bash
curl -s -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"filename":"receipt.jpg","mime":"image/jpeg"}' \
  http://localhost:8001/api/v1/attachments/presign | jq .
```

### 4. OTP Endpoints
```bash
# Start OTP
curl -s -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"purpose":"outpass_approve","channel":"sms","to":"+919876543210"}' \
  http://localhost:8001/api/v1/otp/start | jq .

# Verify OTP (will fail without real code)
curl -s -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"purpose":"outpass_approve","code":"123456"}' \
  http://localhost:8001/api/v1/otp/verify | jq .
```

### 5. Payments
```bash
# Create payment
curl -s -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"student_id":1,"amount_paise":25000,"mode":"upi","receipt_key":"receipt-123"}' \
  http://localhost:8001/api/v1/payments | jq .

# List payments
curl -s -H "Authorization: Bearer $TOKEN" \
  http://localhost:8001/api/v1/payments | jq .
```

## Expected Results

### ✅ Success Indicators
- **Idempotency**: First request returns `X-Idempotency-Replayed: 0`, second returns `1`
- **Push Registration**: Returns `{"ok": true}`
- **Attachment Presign**: Returns `{"configured": false}` (no S3) or presigned URL
- **OTP Start**: Returns `{"ok": true}`
- **OTP Verify**: Returns `{"ok": false}` (expected without real code)
- **Payments**: Returns payment object with reference number

### ⚠️ Fallback Behavior
- **No FCM key**: Push notifications log but don't send
- **No S3 config**: Attachments return "not configured"
- **No MSG91 key**: OTP logs but doesn't send SMS
- **No SendGrid key**: Emails are logged but not sent

## Playwright E2E Tests

Run the comprehensive E2E tests:

```bash
cd api
npm run e2e
```

This will test:
- Idempotency with payments
- Push device registration
- Attachment presign fallback
- OTP endpoints
- All with fresh database seeding

## Environment Setup

For full functionality, add to `.env`:

```bash
# P2: Push Notifications
FCM_SERVER_KEY=your_fcm_server_key

# P2: File Storage
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-demo

# P3: SMS OTP
MSG91_API_KEY=your_msg91_key

# P3: Email
SENDGRID_API_KEY=your_sendgrid_key
MAIL_MAILER=sendgrid
MAIL_FROM_ADDRESS=no-reply@map-hms.in
```

## Migration & Setup

```bash
cd api
php artisan migrate
php artisan optimize:clear
php artisan route:list | grep -E "(payments|otp|devices|attachments)"
```

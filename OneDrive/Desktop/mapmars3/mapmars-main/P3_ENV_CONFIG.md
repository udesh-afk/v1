# P3 Environment Configuration

## Required Environment Variables

Add these to your `.env` file for full P3 functionality:

```bash
# P2: Push Notifications (FCM)
FCM_SERVER_KEY=your_fcm_server_key_here

# P2: File Storage (S3)
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-demo

# P3: SMS OTP (MSG91)
MSG91_API_KEY=your_msg91_api_key

# P3: Email (SendGrid)
SENDGRID_API_KEY=your_sendgrid_api_key
MAIL_MAILER=sendgrid
MAIL_FROM_ADDRESS=no-reply@map-hms.in
MAIL_FROM_NAME="MAP HMS"
```

## Fallback Behavior

All P3 features are designed to fail gracefully:

- **No FCM key**: Push notifications log but don't send
- **No S3 config**: File attachments return "not configured" message
- **No MSG91 key**: OTP logs but doesn't send SMS
- **No SendGrid key**: Emails are logged but not sent

## Testing Without External Services

For development/testing, you can run without any external service keys. The system will:

1. Log all operations instead of sending
2. Return appropriate fallback responses
3. Maintain full functionality for core features

## Production Setup

1. **FCM**: Get server key from Firebase Console
2. **S3**: Create bucket and IAM user with PutObject permissions
3. **MSG91**: Register for DLT templates (required for SMS)
4. **SendGrid**: Create API key with mail send permissions

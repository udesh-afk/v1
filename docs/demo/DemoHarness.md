# Demo Harness - Fast Client Demonstrations

The Demo Harness provides a streamlined way to demonstrate the staff app to clients without going through the OTP flow. It uses deep links and short-lived demo tokens to instantly authenticate users into any role.

## Architecture

1. **Server**: Demo token endpoint (`/v1/demo/session`) that issues short-lived tokens (2 hours) for specific roles
2. **Mobile**: Deep link handler (`maphms://auth/demo`) that bypasses OTP and directly authenticates
3. **Maestro**: Automated test flows that use deep links instead of UI interactions
4. **Scripts**: Automation tools to generate tokens and run tests

## Setup

### 1. Enable Demo Mode on Server

Add to your `.env` file:

```bash
APP_DEMO_MODE=true
DEMO_HMAC_SECRET=your_secure_random_32_byte_hex_string
```

Generate a secure HMAC secret:
```bash
php -r "echo bin2hex(random_bytes(32));"
```

### 2. Deploy Server Changes

Deploy the new `DemoSessionController` and routes to production:

```bash
# On production server
cd /path/to/api
git pull
composer install --no-dev
php artisan config:cache
php artisan route:cache
# Restart PHP-FPM/container
```

### 3. Build Mobile App

The deep link handler is already integrated. Just rebuild:

```bash
cd mobile
npm run android:release
# Or use your existing build process
```

## Usage

### Generate Demo Tokens

```bash
# Generate tokens for all roles
node scripts/generate-demo-tokens.js \
  --tenant STXAV \
  --hmac-secret YOUR_SECRET \
  --api https://stxaviers.mapservices.in

# Or use environment variables
export DEMO_HMAC_SECRET=your_secret
export DEMO_TENANT=STXAV
node scripts/generate-demo-tokens.js
```

This outputs:
- Deep links for each role
- JSON for Maestro automation
- QR code generation instructions

### Test Single Role with Maestro

```bash
maestro test mobile/maestro/demo-deeplink-role.yaml \
  --env roleLink="maphms://auth/demo?tenant=STXAV&token=..." \
  --env role="campus_manager"
```

### Automated Testing (All Roles)

```bash
# Generate tokens and run all tests
./scripts/demo-harness.sh \
  --tenant STXAV \
  --hmac-secret YOUR_SECRET

# Skip tests, just generate tokens
./scripts/demo-harness.sh \
  --tenant STXAV \
  --hmac-secret YOUR_SECRET \
  --skip-tests

# Test single role
./scripts/demo-harness.sh \
  --tenant STXAV \
  --hmac-secret YOUR_SECRET \
  --role campus_manager
```

### Manual Testing (Client Demo)

1. Generate tokens using the script above
2. Create QR codes from the deep links (use https://api.qrserver.com or similar)
3. Client scans QR code → App opens → Instantly authenticated
4. No OTP needed!

## Deep Link Format

```
maphms://auth/demo?tenant=STXAV&token=TOKEN&role=campus_manager&api=https%3A%2F%2Fstxaviers.mapservices.in%2Fv1&tenantId=UUID&tenantName=Name&userId=ID&userName=Name&userPhone=PHONE&userEmail=EMAIL
```

## Security Considerations

- **HMAC Protection**: All token requests must be signed with the shared secret
- **Short Expiration**: Tokens expire in 2 hours
- **Read-Only by Default**: Most tokens have read-only abilities
- **Role-Specific Abilities**: Some roles get write access (e.g., Campus Manager can approve outpasses)
- **Demo Mode Flag**: Endpoint only works when `APP_DEMO_MODE=true`
- **Rate Limiting**: 20 requests per minute per IP

## Troubleshooting

### "Demo Mode Disabled" Error

- Check `APP_DEMO_MODE=true` in `.env`
- Run `php artisan config:cache` to refresh config

### "Invalid Signature" Error

- Ensure `DEMO_HMAC_SECRET` matches between server and token generator
- Check that the nonce is being fetched fresh from `/v1/demo/nonce`

### Deep Link Not Opening App

- Verify AndroidManifest.xml has the intent filter (already added)
- Rebuild the app after manifest changes
- Test with: `adb shell am start -W -a android.intent.action.VIEW -d "maphms://auth/demo?tenant=STXAV&token=test"`

### Token Expired

- Tokens expire in 2 hours
- Regenerate tokens using the script
- For longer demos, increase `DEMO_TOKEN_EXPIRES_HOURS` in config

## Benefits

✅ **10x Faster**: No OTP wait, instant authentication  
✅ **Deterministic**: No flaky UI interactions  
✅ **Scalable**: Test all 8 roles in minutes  
✅ **Client-Friendly**: QR codes for easy access  
✅ **Secure**: HMAC-protected, short-lived tokens  

## Next Steps

1. Deploy server changes to production
2. Generate tokens for St. Xavier's tenant
3. Create QR codes for each role
4. Test with Maestro to verify all roles work
5. Prepare demo materials for client presentation


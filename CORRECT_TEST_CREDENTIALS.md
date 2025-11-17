# ✅ Correct Test Credentials

**Issue:** App not accepting `7777777777`  
**Solution:** Use the correct test phone number

---

## 🔐 Correct Test Credentials

### For Student App:
- **Phone:** `9999999999` ✅
- **OTP:** `123456`
- **Tenant:** STXAV (or any tenant)

### For Staff App:
- **Phone:** `8888888888`
- **OTP:** `123456`

### For Sports Manager (Test Mode):
- **Phone:** `7777777777`
- **OTP:** `123456`
- **Note:** This bypasses API and uses mock authentication (works without database)

### For Sports Manager (if seeded in database):
- **Phone:** `919900000011` or `+919900000011`
- **OTP:** `123456`

---

## 📱 Test Mode Phone Numbers

The app has a **test mode bypass** that works with these phone numbers:
- `9999999999` (Student) - Bypasses API, uses mock authentication
- `8888888888` (Staff - Campus Manager) - Bypasses API, uses mock authentication
- `7777777777` (Staff - Sports Manager) - Bypasses API, uses mock authentication

These numbers bypass the API and use mock authentication, so they work without database or API connection.

---

## ✅ Solution

**Use:** `9999999999` instead of `7777777777`

### Steps:
1. Enter phone: **9999999999**
2. Tap "Send OTP"
3. Enter OTP: **123456**
4. Tap "Verify & Login"
5. Should authenticate successfully

---

## 🔍 How It Works

The app checks for these test numbers in `auth.store.ts`:
```typescript
if ((phone === '9999999999' || phone === '8888888888' || phone === '7777777777') && otp === '123456') {
  // Uses mock authentication - bypasses API
  // 9999999999 = Student
  // 8888888888 = Campus Manager
  // 7777777777 = Sports Manager
}
```

---

## 📝 Note

**Test Mode (Bypasses API - No Database Required):**
- `9999999999` = Student test mode
- `8888888888` = Campus Manager test mode
- `7777777777` = Sports Manager test mode

**Real API Users (Requires Database):**
- `919900000011` = Sports Manager (if seeded in database)
- Other phone numbers = Need to exist in database

For quick testing without API/database, use the test mode numbers above.

---

**Status:** ✅ Use `9999999999` for student app


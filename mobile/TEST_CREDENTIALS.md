# Staff App Test Credentials

## All Staff Role Login Credentials

All test users use the same OTP: **123456**

### Login Credentials by Role:

| Role | Phone Number | OTP | Notes |
|------|--------------|-----|-------|
| **Campus Manager** | `8888888888` | `123456` | Admin role |
| **Rector** | `8888888890` | `123456` | Approvals, PII Reveal |
| **Warden** | `8888888890` | `123456` | Attendance, Checklists |
| **Guard** | `8888888891` | `123456` | Gate operations, Visitors |
| **HK Supervisor** | `8888888892` | `123456` | Housekeeping, Tickets |
| **RM Supervisor** | `8888888893` | `123456` | Room Management, Tickets |
| **Laundry Manager** | `8888888896` | `123456` | Laundry Requests |
| **Sports Manager** | `8888888897` | `123456` | Sports Facilities, Blockouts |

---

## Quick Login Steps for Warden

1. **Open Staff App** on your device
2. **Enter Phone Number**: `8888888890`
3. **Tap "Send OTP"**
4. **Enter OTP**: `123456`
5. **Tap "Verify"** or **"Login"**

---

## What to Test as Warden

After logging in as Warden, you can test:

### 1. Dashboard Tab
- ✅ View statistics
- ✅ Quick actions
- ✅ Unmarked students count (if implemented)

### 2. Attendance Tab
- ✅ View attendance list
- ✅ Select hostel/room
- ✅ Mark attendance
- ✅ See students on leave (visual indicators)
- ✅ Submit room attendance (validation)

### 3. Checklist Tab
- ✅ View daily checklists
- ✅ Open checklist detail
- ✅ Mark checklist items
- ✅ Add notes/photos
- ✅ Submit checklist

### 4. New Features (if implemented)
- ✅ Unmarked students tracking
- ✅ Leave auto-derivation visual
- ✅ Submit validation

---

## Troubleshooting

### If login fails:
1. Check if phone number is correct: `8888888890`
2. Check if OTP is correct: `123456`
3. Ensure app is connected to backend
4. Check if test user exists in database

### If OTP not received:
- In test/dev mode, OTP should be `123456` automatically
- Check backend logs if OTP verification fails

---

**Note**: These are test credentials for development/testing only.
**Never use these in production!**


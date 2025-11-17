# 🚀 Quick Start Testing Guide

**Date:** November 13, 2025  
**Purpose:** Get the mobile app running and tested quickly

---

## ⚡ Quick Start (5 Minutes)

### Step 1: Rebuild App (2 min)
```powershell
cd mobile
npm run android:student
```

### Step 2: Test Login (2 min)
1. Open app
2. Select tenant: **STXAV**
3. Enter phone: **7777777777**
4. Tap "Send OTP"
5. Enter OTP: **123456**
6. Tap "Verify & Login"

### Step 3: Verify Dashboard (1 min)
- ✅ Dashboard loads
- ✅ Shows greeting card
- ✅ Shows service cards
- ✅ No errors in console

---

## 🧪 Test Credentials

| Field | Value |
|-------|-------|
| **Phone** | `7777777777` |
| **OTP** | `123456` (bypass code) |
| **Tenant** | `STXAV` |

---

## ✅ Expected Results

### Authentication
- ✅ OTP sent successfully
- ✅ OTP verified successfully
- ✅ Auth token received
- ✅ Redirected to dashboard

### Dashboard
- ✅ Greeting card shows "Test Student"
- ✅ Service cards visible
- ✅ No loading errors
- ✅ Data loads correctly

---

## 🐛 Quick Troubleshooting

### Issue: App won't connect to API
**Fix:** Check `mobile/src/config/app.config.ts` - `IS_PRODUCTION` should be `true`

### Issue: 401 Unauthorized
**Fix:** Log out and log in again to refresh token

### Issue: OTP not sending
**Fix:** Verify phone number format (10 digits) and tenant code

### Issue: Dashboard shows no data
**Fix:** Check console logs for API errors

---

## 📱 Testing Checklist

- [ ] App builds successfully
- [ ] Tenant selection works
- [ ] OTP send works
- [ ] OTP verify works
- [ ] Dashboard loads
- [ ] Data displays correctly
- [ ] Navigation works
- [ ] No console errors

---

## 🎯 Success Criteria

✅ **App is working if:**
- Can authenticate successfully
- Dashboard loads with data
- All API calls succeed
- No errors in console

---

**Time to Test:** ~5 minutes  
**Status:** ✅ Ready to test






# 🔍 Debug: Verify OTP Not Proceeding

**Issue:** OTP send works, but verify/login doesn't proceed to dashboard

---

## 🔍 What to Check

### 1. Check Console Logs

**Open Metro bundler console and look for:**

#### When you tap "Verify & Login":
```
[API Request] {
  method: 'POST',
  url: '/mobile/auth/verify-otp',
  tenant: 'STXAV'
}
```

#### API Response:
```
[API Response] {
  success: true/false,
  data: { token, user }
}
```

#### Errors:
```
[API Error] {
  status: 401/404/500,
  message: 'Error message'
}
```

---

## 🐛 Common Issues

### Issue 1: API Response Format Mismatch

**Symptom:** API returns data but app doesn't recognize it

**Check:**
- API returns: `{ success: true, data: { token, user } }`
- App expects: `{ success: true, data: { token, user } }`

**Fix:** Verify response structure matches

---

### Issue 2: Role Validation Failing

**Symptom:** User authenticated but role doesn't match

**Check:**
- User role from API: Should be "Student" or "student"
- App expects: "student" for student app

**Fix:** Check if role is lowercase/uppercase mismatch

---

### Issue 3: Navigation Not Updating

**Symptom:** `isAuthenticated` is true but screen doesn't change

**Check:**
- RootNavigator checks `isAuthenticated` and `selectedTenant`
- Both must be true to show dashboard

**Fix:** Verify both conditions are met

---

### Issue 4: Error Not Displayed

**Symptom:** Nothing happens, no error shown

**Check:**
- Error might be caught but not displayed
- Check console for errors
- Check if Alert is being shown

---

## 🔧 Debug Steps

### Step 1: Check Console

1. Open Metro bundler terminal
2. Tap "Verify & Login"
3. Look for:
   - API request log
   - API response log
   - Any error messages

### Step 2: Check Error Alert

- Is an error alert showing?
- What does it say?
- If no alert, error might be silent

### Step 3: Check API Response

**Expected API Response:**
```json
{
  "success": true,
  "data": {
    "token": "122|...",
    "user": {
      "id": "373",
      "name": "Test Student",
      "phone": "7777777777",
      "kind": "student",
      "role": "Student"
    }
  }
}
```

**Check if:**
- `success` is `true`
- `data.token` exists
- `data.user` exists
- `user.role` is "Student" or "student"

---

## 🔍 Quick Checks

### In Console, Look For:

1. **API Request:**
   ```
   [API Request] POST /mobile/auth/verify-otp
   ```

2. **API Response:**
   ```
   [API Response] { success: true, data: {...} }
   ```

3. **Errors:**
   ```
   [API Error] { status: 401, message: '...' }
   ```

4. **State Updates:**
   ```
   isAuthenticated: true
   ```

---

## ⚠️ Most Likely Issues

### 1. Role Validation
- User role might not match expected format
- Check if role is "Student" vs "student"

### 2. API Response Format
- Response might not have `success: true`
- Or `data` structure might be different

### 3. Silent Error
- Error might be caught but not shown
- Check console for any errors

---

## ✅ What Should Happen

1. Tap "Verify & Login"
2. Console shows: `[API Request] POST /mobile/auth/verify-otp`
3. Console shows: `[API Response] { success: true, ... }`
4. State updates: `isAuthenticated: true`
5. Navigation updates: Dashboard appears
6. No errors in console

---

**Next:** Check console logs and share what you see






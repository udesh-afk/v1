# Mobile UAT Token Generation Guide

**Purpose:** Generate authentication tokens for all mobile roles during UAT testing

---

## 🔑 Quick Token Generation

### **Method 1: Individual Role Tokens**
```bash
# Guard
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "guard@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'

# Warden H1  
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "warden.h1@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'

# HK Supervisor
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "hk@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'

# RM Supervisor
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "rm@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'

# Laundry Manager
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "laundry@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'

# Sports Manager
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "sports@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'
```

### **Method 2: Bulk Token Generation Script**
```bash
#!/bin/bash
# generate_tokens.sh

API_BASE="http://localhost:8001/api/v1"
ROLES=(
  "guard@demo.map.ac.in:Guard"
  "warden.h1@demo.map.ac.in:Warden"
  "hk@demo.map.ac.in:HKSupervisor"
  "rm@demo.map.ac.in:RMSupervisor"
  "laundry@demo.map.ac.in:LaundryManager"
  "sports@demo.map.ac.in:SportsManager"
)

echo "Generating tokens for mobile UAT..."

for role in "${ROLES[@]}"; do
  IFS=':' read -r email role_name <<< "$role"
  
  echo "Generating token for $role_name ($email)..."
  
  TOKEN=$(curl -s -X POST "$API_BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\": \"$email\", \"password\": \"demo123\", \"device_name\": \"UAT-Testing\"}" \
    | jq -r '.data.token')
  
  if [ "$TOKEN" != "null" ] && [ "$TOKEN" != "" ]; then
    echo "✅ $role_name: $TOKEN"
  else
    echo "❌ Failed to generate token for $role_name"
  fi
done
```

---

## 🔒 Security Notes

### **Token Usage**
- **Purpose:** UAT testing only
- **Expiry:** Tokens expire based on Sanctum configuration
- **Scope:** Full API access for authenticated user
- **Storage:** Never commit tokens to repository

### **Best Practices**
1. **Generate fresh tokens** for each UAT session
2. **Use descriptive device_name** (e.g., "UAT-Testing-Role-Name")
3. **Store tokens securely** during testing
4. **Revoke tokens** after UAT completion
5. **Never log tokens** in production

### **Token Revocation**
```bash
# Revoke all tokens for a user
curl -X DELETE http://localhost:8001/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"

# Or revoke via Tinker
php artisan tinker
>>> User::find(USER_ID)->tokens()->delete();
```

---

## 📋 Token Usage in API Tests

### **Example: Guard Gate Operations**
```bash
GUARD_TOKEN="1|TP99XCfrzgmrxMpBUpC6HFFce9TYr9dkmYpxiCpr37f154d4"

# Get today's out-passes
curl -X GET http://localhost:8001/api/v1/gate/outpasses/today \
  -H "Authorization: Bearer $GUARD_TOKEN" \
  -H "X-Device-UUID: DEMO-TABLET-01"

# Record student OUT
curl -X POST http://localhost:8001/api/v1/gate/out \
  -H "Authorization: Bearer $GUARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"student_id": "STD-001", "method": "manual"}'
```

### **Example: Warden Attendance Operations**
```bash
WARDEN_TOKEN="2|p5FaAkazyf4jc26yxi8MqSPuRjwhf6yjV28qIwon96d49a42"

# Get today's attendance session
curl -X GET http://localhost:8001/api/v1/attendance/sessions/today \
  -H "Authorization: Bearer $WARDEN_TOKEN"

# Mark student attendance
curl -X POST http://localhost:8001/api/v1/attendance/sessions/1/students/1/mark \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "present"}'
```

---

## 🚨 Troubleshooting

### **Common Issues**

**1. AUTH_FORBIDDEN (403)**
- **Cause:** Role not in mobile-enabled roles list
- **Fix:** Check `LoginPolicy.php` mobile roles array
- **Verify:** User has correct `kind` field in database

**2. AUTH_INVALID_CREDENTIALS (401)**
- **Cause:** Wrong email/password combination
- **Fix:** Verify credentials in demo data
- **Check:** User exists and is not archived

**3. Token Generation Fails**
- **Cause:** API server not running or database issues
- **Fix:** Ensure `php artisan serve` is running on port 8001
- **Verify:** Database connection and demo data seeded

---

**Generated:** October 6, 2025  
**Branch:** chore/mobile-uat-all-roles-v1.3

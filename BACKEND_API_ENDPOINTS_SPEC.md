# Backend API Endpoints Specification

**Date**: October 22, 2025  
**Purpose**: Complete API specification for mobile QR, step-up OTP, and feature flag implementations

---

## 1. Step-Up OTP Endpoints

### POST /api/v1/auth/step-up/request
**Purpose**: Send step-up OTP for sensitive action verification

**Headers**:
```
Authorization: Bearer {access_token}
Content-Type: application/json
X-App-Variant: student|staff
```

**Request Body**:
```json
{
  "action": "approve_gate_pass",
  "resource_type": "gate_pass",
  "resource_id": 123,
  "metadata": {
    "student_uid": "STU12345",
    "student_name": "John Doe"
  }
}
```

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "message": "Verification code sent to +91 98765XXXXX",
  "expires_at": "2025-10-22T14:10:00Z",
  "retry_after": 60
}
```

**429 Too Many Requests**:
```json
{
  "success": false,
  "message": "Too many OTP requests. Please try again in 60 seconds",
  "retry_after": 60
}
```

**Implementation Notes**:
- Generate 6-digit OTP
- Store in `step_up_otps` table with 5-minute expiry
- Rate limit: Max 3 requests per 10 minutes
- Log to `AUDIT_LOG` with `event_type: 'step_up_otp_requested'`
- Redact phone number in logs (last 4 digits only)

---

### POST /api/v1/auth/step-up/verify
**Purpose**: Verify step-up OTP and create session token

**Headers**:
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "otp": "123456",
  "action": "approve_gate_pass",
  "resource_type": "gate_pass",
  "resource_id": 123
}
```

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "message": "Verification successful",
  "session_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "expires_at": "2025-10-22T14:15:00Z"
}
```

**400 Bad Request** (Invalid OTP):
```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "attempts_remaining": 2
}
```

**423 Locked** (Too Many Attempts):
```json
{
  "success": false,
  "message": "Account temporarily locked due to too many failed attempts",
  "retry_after": 600
}
```

**Implementation Notes**:
- Verify OTP matches and not expired
- Max 3 attempts before locking (10 minutes)
- Generate JWT session token valid for 5 minutes
- Include claims: `user_id`, `action`, `resource_type`, `resource_id`
- Delete OTP from database after successful verification
- Log to `AUDIT_LOG` with `event_type: 'step_up_otp_verified'`

---

## 2. Gate Pass QR Endpoints

### GET /api/v1/gate/verify-student/:studentUid
**Purpose**: Verify student exists and check for active approved gate pass

**Headers**:
```
Authorization: Bearer {access_token}
X-App-Variant: staff
```

**Path Parameters**:
- `studentUid`: Student unique identifier (e.g., "STU12345")

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "data": {
    "student_uid": "STU12345",
    "name": "John Doe",
    "hostel_name": "Hostel A",
    "hostel_id": 5,
    "room_number": "101",
    "tenant_id": "abc123",
    "campus_id": 1,
    "has_approved_pass": true,
    "pass_details": {
      "id": 456,
      "purpose": "Medical appointment",
      "out_date": "2025-10-22",
      "out_time": "14:00",
      "expected_in_date": "2025-10-22",
      "expected_in_time": "18:00",
      "approved_by": "Dr. Rector",
      "approved_at": "2025-10-22T10:30:00Z"
    }
  }
}
```

**404 Not Found**:
```json
{
  "success": false,
  "message": "Student not found"
}
```

**Implementation Notes**:
- Verify `studentUid` belongs to same tenant as authenticated user
- Query `STUDENTS` table joined with `GATE_PASSES`
- Check for `status='approved'` AND `out_date >= TODAY`
- Return only most recent approved pass if multiple exist
- No sensitive data (medical, financial)

---

### POST /api/v1/gate/exit
**Purpose**: Record student gate exit

**Headers**:
```
Authorization: Bearer {access_token}
X-App-Variant: staff
```

**Request Body**:
```json
{
  "student_uid": "STU12345",
  "action": "exit",
  "timestamp": "2025-10-22T14:05:00Z",
  "guard_name": "Security Guard",
  "method": "qr_scan",
  "emergency": false,
  "notes": "Optional notes"
}
```

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "message": "Gate exit recorded successfully",
  "data": {
    "gate_log_id": 789,
    "student_uid": "STU12345",
    "student_name": "John Doe",
    "exit_time": "2025-10-22T14:05:00Z",
    "has_approved_pass": true,
    "gate_pass_id": 456
  }
}
```

**400 Bad Request** (No approved pass + not emergency):
```json
{
  "success": false,
  "message": "No approved gate pass found. Use emergency flag if needed.",
  "code": "NO_APPROVED_PASS"
}
```

**Implementation Notes**:
- Create entry in `GATE_LOGS` table
- Fields: `student_id`, `tenant_id`, `action='exit'`, `exit_time`, `recorded_by`, `method`, `emergency_flag`
- If `emergency=true`, still allow but flag for review
- Log to `AUDIT_LOG`
- Send push notification to student (if enabled)
- Update gate pass status to `active` if not already

---

### POST /api/v1/gate/entry
**Purpose**: Record student gate entry

**Headers**: Same as `/gate/exit`

**Request Body**:
```json
{
  "student_uid": "STU12345",
  "action": "entry",
  "timestamp": "2025-10-22T18:10:00Z",
  "guard_name": "Security Guard",
  "method": "qr_scan",
  "notes": "Optional notes"
}
```

**Responses**: Similar to `/gate/exit`

**Implementation Notes**:
- Create entry in `GATE_LOGS`
- Update gate pass status to `completed` if exists
- Check if late return (after `expected_in_time`) → flag for rector review
- Log to `AUDIT_LOG`
- Send push notification to student

---

## 3. Gate Pass Approval Endpoints

### GET /api/v1/gate-passes
**Purpose**: Fetch gate passes (with filters)

**Headers**:
```
Authorization: Bearer {access_token}
```

**Query Parameters**:
- `status` (optional): `pending|approved|rejected|active|completed`
- `limit` (optional, default: 20): Max results
- `offset` (optional, default: 0): Pagination offset
- `student_id` (optional): Filter by student

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "data": [
    {
      "id": 123,
      "student_id": 101,
      "student_name": "John Doe",
      "student_uid": "STU12345",
      "hostel_name": "Hostel A",
      "purpose": "Medical appointment",
      "out_date": "2025-10-22",
      "out_time": "14:00",
      "expected_in_date": "2025-10-22",
      "expected_in_time": "18:00",
      "status": "pending",
      "created_at": "2025-10-22T09:00:00Z",
      "updated_at": "2025-10-22T09:00:00Z"
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 20,
    "offset": 0,
    "has_more": true
  }
}
```

**Implementation Notes**:
- Apply tenant isolation (`tenant_id`)
- Apply role-based scope (Rector sees all, Warden sees own hostel)
- Eager load student and hostel relationships
- Order by `created_at DESC`

---

### POST /api/v1/gate-passes/:id/approve
**Purpose**: Approve a gate pass (requires step-up OTP)

**Headers**:
```
Authorization: Bearer {access_token}
X-Step-Up-Token: eyJ0eXAiOiJKV1QiLCJhbGc...
```

**Request Body**:
```json
{
  "approved_by": "Dr. Rector",
  "approved_at": "2025-10-22T10:30:00Z",
  "notes": "Optional approval notes"
}
```

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "message": "Gate pass approved successfully",
  "data": {
    "id": 123,
    "status": "approved",
    "approved_by": "Dr. Rector",
    "approved_at": "2025-10-22T10:30:00Z"
  }
}
```

**403 Forbidden** (Missing or invalid step-up token):
```json
{
  "success": false,
  "message": "Step-up authentication required for this action",
  "code": "STEP_UP_REQUIRED"
}
```

**Implementation Notes**:
- Verify `X-Step-Up-Token` JWT
- Check JWT claims match this resource (`resource_id`, `action='approve_gate_pass'`)
- Check user has permission (Policy: `approve-gate-pass`)
- Update `GATE_PASSES`: `status='approved'`, `approved_by`, `approved_at`
- Log to `AUDIT_LOG` with step-up token ID
- Send push notification to student
- Create notification record in `NOTIFICATIONS` table

---

### POST /api/v1/gate-passes/:id/reject
**Purpose**: Reject a gate pass (requires step-up OTP)

**Headers**: Same as approve

**Request Body**:
```json
{
  "rejected_by": "Dr. Rector",
  "rejection_reason": "Insufficient justification",
  "rejected_at": "2025-10-22T10:35:00Z"
}
```

**Responses**: Similar to approve

**Implementation Notes**:
- Same security checks as approve
- `rejection_reason` is required
- Update `GATE_PASSES`: `status='rejected'`, `rejected_by`, `rejection_reason`, `rejected_at`
- Send push notification to student with reason

---

## 4. Feature Flags Endpoint

### GET /api/v1/tenant/feature-flags
**Purpose**: Fetch tenant-specific feature flags

**Headers**:
```
Authorization: Bearer {access_token}
```

**Responses**:

**200 OK**:
```json
{
  "success": true,
  "data": {
    "sports_module_enabled": true,
    "laundry_module_enabled": false,
    "security_module_enabled": true,
    "visitor_management_enabled": false,
    "medical_module_enabled": false,
    "emergency_contacts_enabled": true,
    "sms_notifications_enabled": true,
    "email_notifications_enabled": false,
    "push_notifications_enabled": true,
    "payment_integration_enabled": false,
    "qr_gate_pass_enabled": true,
    "biometric_attendance_enabled": false,
    "hostel_transfer_enabled": false,
    "bulk_import_enabled": true
  }
}
```

**Implementation Notes**:
- Query `TENANT_FEATURE_FLAGS` table
- Cache at tenant level (15-minute expiry)
- Return all flags (defaults to `false` if not set)
- No sensitive data

---

## 5. Database Schema Updates

### `step_up_otps` Table
```sql
CREATE TABLE step_up_otps (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tenant_id VARCHAR(255) NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    otp VARCHAR(6) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id BIGINT UNSIGNED,
    metadata JSON,
    attempts INT DEFAULT 0,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_action (user_id, action),
    INDEX idx_expires (expires_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### `step_up_sessions` Table
```sql
CREATE TABLE step_up_sessions (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tenant_id VARCHAR(255) NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    session_token VARCHAR(500) NOT NULL UNIQUE,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id BIGINT UNSIGNED,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_token (session_token),
    INDEX idx_expires (expires_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### `gate_logs` Table (if not exists)
```sql
CREATE TABLE gate_logs (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tenant_id VARCHAR(255) NOT NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    gate_pass_id BIGINT UNSIGNED NULL,
    action ENUM('exit', 'entry') NOT NULL,
    exit_time TIMESTAMP NULL,
    entry_time TIMESTAMP NULL,
    recorded_by VARCHAR(255) NOT NULL, -- Guard name
    recorded_by_user_id BIGINT UNSIGNED NULL,
    method ENUM('qr_scan', 'manual', 'emergency') DEFAULT 'manual',
    emergency_flag BOOLEAN DEFAULT FALSE,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tenant_student (tenant_id, student_id),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (gate_pass_id) REFERENCES gate_passes(id) ON DELETE SET NULL,
    FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);
```

### `tenant_feature_flags` Table
```sql
CREATE TABLE tenant_feature_flags (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tenant_id VARCHAR(255) NOT NULL UNIQUE,
    sports_module_enabled BOOLEAN DEFAULT FALSE,
    laundry_module_enabled BOOLEAN DEFAULT FALSE,
    security_module_enabled BOOLEAN DEFAULT TRUE,
    visitor_management_enabled BOOLEAN DEFAULT FALSE,
    medical_module_enabled BOOLEAN DEFAULT FALSE,
    emergency_contacts_enabled BOOLEAN DEFAULT TRUE,
    sms_notifications_enabled BOOLEAN DEFAULT FALSE,
    email_notifications_enabled BOOLEAN DEFAULT FALSE,
    push_notifications_enabled BOOLEAN DEFAULT TRUE,
    payment_integration_enabled BOOLEAN DEFAULT FALSE,
    qr_gate_pass_enabled BOOLEAN DEFAULT TRUE,
    biometric_attendance_enabled BOOLEAN DEFAULT FALSE,
    hostel_transfer_enabled BOOLEAN DEFAULT FALSE,
    bulk_import_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tenant (tenant_id)
);
```

---

## 6. Middleware & Security

### StepUpAuthMiddleware (Laravel)
```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\StepUpSession;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class StepUpAuthMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->header('X-Step-Up-Token');
        
        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Step-up authentication required',
                'code' => 'STEP_UP_REQUIRED'
            ], 403);
        }
        
        try {
            // Decode JWT
            $decoded = JWT::decode($token, new Key(config('app.step_up_secret'), 'HS256'));
            
            // Verify session exists and not expired
            $session = StepUpSession::where('session_token', $token)
                ->where('expires_at', '>', now())
                ->first();
                
            if (!$session) {
                throw new \Exception('Invalid or expired session');
            }
            
            // Verify user matches
            if ($decoded->user_id !== auth()->id()) {
                throw new \Exception('Session user mismatch');
            }
            
            // Attach session to request
            $request->merge(['step_up_session' => $session]);
            
            return $next($request);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid step-up authentication',
                'code' => 'STEP_UP_INVALID'
            ], 403);
        }
    }
}
```

---

## 7. Testing Checklist

### Step-Up OTP
- [ ] Request OTP → SMS sent, OTP stored in DB
- [ ] Verify correct OTP → Session token generated
- [ ] Verify incorrect OTP → Error, attempts decremented
- [ ] Max attempts exceeded → Account locked
- [ ] OTP expires after 5 minutes → Verification fails
- [ ] Rate limiting works (3 requests per 10 min)
- [ ] Audit logs created for all actions

### Gate QR
- [ ] Verify student → Correct data returned
- [ ] Verify non-existent student → 404 error
- [ ] Record exit with approved pass → Success
- [ ] Record exit without pass (emergency) → Success with flag
- [ ] Record entry → Pass marked completed
- [ ] Late return → Flagged for review
- [ ] QR from different tenant → Rejected

### Gate Pass Approval
- [ ] Approve with valid step-up token → Success
- [ ] Approve without step-up token → 403 error
- [ ] Approve with expired token → 403 error
- [ ] Reject with reason → Success
- [ ] Student receives push notification

### Feature Flags
- [ ] Fetch flags → All flags returned
- [ ] Mobile hides disabled modules
- [ ] Cache works (no DB query on subsequent requests within 15 min)
- [ ] Different tenants have different flags

---

## 8. Implementation Priority

1. **Critical** (Required for QR & approvals):
   - Step-up OTP endpoints
   - Gate verification endpoint
   - Gate exit/entry endpoints
   - Gate pass approve/reject endpoints

2. **High** (User experience):
   - Feature flags endpoint
   - Audit logging
   - Push notifications

3. **Medium** (Nice to have):
   - Advanced analytics
   - Bulk operations
   - Export features

---

**Status**: 📋 Backend specification complete  
**Next**: Implement controllers, policies, and tests in Laravel API


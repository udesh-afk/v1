# API Testing Guide - Student App 21 Points

## Overview

This guide provides API testing scenarios and test cases for all new endpoints implemented for the 21 UI/UX points.

---

## Testing Tools

### Recommended Tools:
- **Postman**: For manual API testing
- **Insomnia**: Alternative API client
- **cURL**: Command-line testing
- **Laravel PHPUnit**: For automated tests

---

## Base Configuration

### Base URL
```
Production: https://api.mapservices.in/v1
Development: http://localhost:8000/api/v1
```

### Authentication
All endpoints require authentication:
```
Authorization: Bearer {token}
```

### Headers
```
Content-Type: application/json
Accept: application/json
```

---

## Test Scenarios

### 1. Leaves API (`/api/v1/student/leaves`)

#### 1.1 GET /api/v1/student/leaves
**Test Case**: List all leaves for authenticated student

**Request**:
```http
GET /api/v1/student/leaves
Authorization: Bearer {token}
```

**Expected Response** (200 OK):
```json
{
  "data": [
    {
      "id": "1",
      "unique_id": "LEV-ABC12345",
      "title": "Family Emergency",
      "description": "Need to attend family function",
      "reason_for_leave": "Family Emergency",
      "from_date": "2025-10-20",
      "to_date": "2025-10-22",
      "status": "approved",
      "rejection_reason": null,
      "submitted_date": "2025-10-15 10:30:00",
      "created_at": "2025-10-15T10:30:00Z"
    }
  ]
}
```

**Test Cases**:
- ✅ Returns empty array if no leaves
- ✅ Returns only student's own leaves
- ✅ Sorted by submitted_at (latest first)
- ✅ Non-student users get 403 Forbidden

---

#### 1.2 POST /api/v1/student/leaves
**Test Case**: Create new leave request

**Request**:
```http
POST /api/v1/student/leaves
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Personal Work",
  "reason_for_leave": "Personal work at home",
  "from_date": "2025-11-10",
  "to_date": "2025-11-12",
  "emergency_contact": "9876543210",
  "idempotency_key": "unique-request-id-123"
}
```

**Expected Response** (201 Created):
```json
{
  "message": "Leave request created successfully",
  "data": {
    "id": "2",
    "unique_id": "LEV-XYZ67890"
  }
}
```

**Validation Tests**:
- ✅ Required fields: title, reason_for_leave, from_date, to_date
- ✅ to_date must be >= from_date
- ✅ Emergency contact optional
- ✅ Duplicate idempotency_key returns existing leave (200 OK)
- ✅ Unique ID auto-generated (format: LEV-XXXXXXXX)

**Error Cases**:
- Missing required field → 422 Validation Error
- to_date < from_date → 422 Validation Error
- Non-student user → 403 Forbidden

---

#### 1.3 GET /api/v1/student/leaves/{id}
**Test Case**: Get specific leave details

**Request**:
```http
GET /api/v1/student/leaves/1
Authorization: Bearer {token}
```

**Expected Response** (200 OK):
```json
{
  "data": {
    "id": "1",
    "unique_id": "LEV-ABC12345",
    "title": "Family Emergency",
    "description": "Need to attend family function",
    "reason_for_leave": "Family Emergency",
    "from_date": "2025-10-20",
    "to_date": "2025-10-22",
    "emergency_contact": "9876543210",
    "status": "approved",
    "rejection_reason": null,
    "submitted_date": "2025-10-15 10:30:00",
    "created_at": "2025-10-15T10:30:00Z"
  }
}
```

**Test Cases**:
- ✅ Returns leave if exists and belongs to student
- ✅ Returns 404 if leave not found
- ✅ Returns 404 if leave belongs to different student
- ✅ Non-student user → 403 Forbidden

---

### 2. Sick Leaves API (`/api/v1/student/sick-leaves`)

#### 2.1 GET /api/v1/student/sick-leaves
**Similar to Leaves GET endpoint**

**Expected Response Format**: Same structure as Leaves

---

#### 2.2 POST /api/v1/student/sick-leaves
**Test Case**: Create new sick leave request

**Request**:
```http
POST /api/v1/student/sick-leaves
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Fever and Cold",
  "illness": "Fever and Cold",
  "illness_details": "High fever and severe cold symptoms",
  "need_medical_attention": true,
  "contact_parents": false,
  "idempotency_key": "unique-sick-leave-123"
}
```

**Expected Response** (201 Created):
```json
{
  "message": "Sick leave request created successfully",
  "data": {
    "id": "1",
    "unique_id": "SLK-ABC12345"
  }
}
```

**Validation Tests**:
- ✅ Required fields: title, illness, illness_details, need_medical_attention, contact_parents
- ✅ need_medical_attention must be boolean
- ✅ contact_parents must be boolean
- ✅ Unique ID auto-generated (format: SLK-XXXXXXXX)

---

#### 2.3 GET /api/v1/student/sick-leaves/{id}
**Similar to Leaves GET/{id} endpoint**

---

### 3. Guest Entries API (`/api/v1/student/guest-entries`)

#### 3.1 GET /api/v1/student/guest-entries
**Similar to Leaves GET endpoint**

**Expected Response**: Includes `guests` array (JSON)

---

#### 3.2 POST /api/v1/student/guest-entries
**Test Case**: Create new guest entry request

**Request**:
```http
POST /api/v1/student/guest-entries
Authorization: Bearer {token}
Content-Type: application/json

{
  "guests": [
    {
      "name": "John Doe",
      "phone": "9876543210",
      "relationship": "Father",
      "id_type": "aadhar_card",
      "id_number": "123456789012"
    },
    {
      "name": "Jane Doe",
      "phone": "9876543211",
      "relationship": "Mother",
      "id_type": "aadhar_card",
      "id_number": "987654321098"
    }
  ],
  "primary_contact_mobile": "9876543210",
  "visit_date": "2025-11-15",
  "check_in_time": "10:00",
  "check_out_time": "18:00",
  "purpose_to_visit": "Family visit",
  "idempotency_key": "unique-guest-entry-123"
}
```

**Expected Response** (201 Created):
```json
{
  "message": "Guest entry request created successfully",
  "data": {
    "id": "1",
    "unique_id": "GST-ABC12345"
  }
}
```

**Validation Tests**:
- ✅ guests array required (min 1, max 4)
- ✅ Each guest must have: name, relationship, id_type, id_number
- ✅ id_type must be: aadhar_card, driving_license, passport, voter_id
- ✅ check_out_time must be after check_in_time
- ✅ Unique ID auto-generated (format: GST-XXXXXXXX)

**Error Cases**:
- More than 4 guests → 422 Validation Error
- Invalid id_type → 422 Validation Error
- check_out_time < check_in_time → 422 Validation Error

---

#### 3.3 GET /api/v1/student/guest-entries/{id}
**Expected Response**: Includes full guests array with all details

---

### 4. Room Changes API (`/api/v1/student/room-changes`)

#### 4.1 GET /api/v1/student/room-changes
**Similar to Leaves GET endpoint**

---

#### 4.2 POST /api/v1/student/room-changes
**Test Case**: Create new room change request

**Request**:
```http
POST /api/v1/student/room-changes
Authorization: Bearer {token}
Content-Type: application/json

{
  "description": "Need to move to a different room due to personal reasons",
  "preferred_room_number": "205",
  "preferred_floor": "2nd Floor",
  "sharing_preference": "double",
  "date_required": "2025-11-20",
  "idempotency_key": "unique-room-change-123"
}
```

**Expected Response** (201 Created):
```json
{
  "message": "Room change request created successfully",
  "data": {
    "id": "1",
    "unique_id": "RMC-ABC12345"
  }
}
```

**Validation Tests**:
- ✅ Required fields: description
- ✅ Optional fields: preferred_room_number, preferred_floor, sharing_preference, date_required
- ✅ sharing_preference must be: single, double, triple, quad
- ✅ Unique ID auto-generated (format: RMC-XXXXXXXX)

---

#### 4.3 GET /api/v1/student/room-changes/{id}
**Similar to Leaves GET/{id} endpoint**

---

### 5. Profile API Update (`/api/v1/student/profile`)

#### 5.1 GET /api/v1/student/profile
**Test Case**: Verify tenant_logo_url in response

**Request**:
```http
GET /api/v1/student/profile
Authorization: Bearer {token}
```

**Expected Response** (200 OK):
```json
{
  "data": {
    "id": "1",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "kind": "student",
    "tenant_id": "123",
    "tenant_logo_url": "https://s3.amazonaws.com/bucket/path/to/logo.png?signature=..."
  }
}
```

**Test Cases**:
- ✅ tenant_logo_url present if tenant has logo configured
- ✅ tenant_logo_url is null if no logo configured
- ✅ S3 URLs are presigned (temporary)
- ✅ Local storage URLs are public

---

## Automated Testing Script

### Postman Collection

Create Postman collection with:
1. Environment variables (base_url, token)
2. Pre-request scripts for token management
3. Test scripts for assertions
4. Collection variables

### cURL Test Scripts

```bash
#!/bin/bash
# test-api-21-points.sh

BASE_URL="http://localhost:8000/api/v1"
TOKEN="your-auth-token"

echo "Testing Leaves API..."

# Test GET leaves
curl -X GET "$BASE_URL/student/leaves" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"

# Test POST leave
curl -X POST "$BASE_URL/student/leaves" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Test Leave",
    "reason_for_leave": "Testing",
    "from_date": "2025-11-10",
    "to_date": "2025-11-12"
  }'

echo ""
echo "✅ Tests complete!"
```

---

## Load Testing

### Recommended Scenarios:
1. **Concurrent Requests**: Test 10-50 concurrent students creating requests
2. **List Endpoints**: Test pagination if implemented
3. **Rate Limiting**: Verify rate limits work correctly

### Tools:
- **JMeter**: For load testing
- **Artillery**: Alternative load testing tool
- **Laravel Telescope**: For monitoring during testing

---

## Security Testing

### Test Cases:
1. ✅ Authentication required (should fail without token)
2. ✅ Student can only access own data
3. ✅ SQL injection attempts blocked
4. ✅ XSS attempts blocked
5. ✅ Rate limiting enforced

---

## Sign-Off

**Tested By**: _________________  
**Date**: _________________  
**Results**: _________________  
**Status**: _________________

---

**Document End**


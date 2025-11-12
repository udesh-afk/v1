# Mobile App Backend Configuration

## 🌐 Base URLs

### Central API (For Tenant Discovery)
```
https://api.doceframework.com/api/v1/
```

### Tenant-Specific API (For KTC)
```
https://ktc.doceframework.com/api/v1/
```

---

## 🔐 Authentication

### 1. Get Available Tenants
**Endpoint:** `GET https://api.doceframework.com/api/v1/tenants`

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Kaveri Tech College",
      "code": "KTC",
      "domains": [
        {
          "domain": "ktc.doceframework.com"
        }
      ]
    }
  ]
}
```

### 2. Send OTP
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/auth/send-otp`

**Request:**
```json
{
  "phone": "+919876543210"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully",
  "otp": "123456"  // Only in development
}
```

### 3. Verify OTP & Login
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/auth/verify-otp`

**Request:**
```json
{
  "phone": "+919876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "user": {
    "id": 1,
    "name": "Rajesh Kumar",
    "phone": "+919876543210",
    "email": "rajesh.kumar@ktc.edu",
    "kind": "student"
  },
  "student": {
    "id": 1,
    "student_uid": "KTC-2024-0001",
    "roll_no": "KTC2024001",
    "program": "B.Tech",
    "branch": "Computer Science",
    "year_of_study": 1
  }
}
```

### 4. Get Current User
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/auth/me`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": 1,
  "name": "Rajesh Kumar",
  "phone": "+919876543210",
  "email": "rajesh.kumar@ktc.edu",
  "kind": "student",
  "student": {
    "id": 1,
    "student_uid": "KTC-2024-0001",
    "roll_no": "KTC2024001",
    "hostel": {
      "id": 1,
      "name": "Boys Hostel 1"
    },
    "room_allocation": {
      "room": {
        "number": "101",
        "floor": "1"
      },
      "bed": {
        "code": "A"
      }
    }
  }
}
```

### 5. Logout
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/auth/logout`

**Headers:**
```
Authorization: Bearer {token}
```

---

## 📋 Student Features

### Dashboard
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/dashboard`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "role": "student",
  "stats": {
    "pending_outpasses": 2,
    "active_outpasses": 1,
    "attendance_percentage": 85.5,
    "pending_tickets": 3
  }
}
```

### Out-Pass Management

#### Create Out-Pass
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/outpasses`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "type": "leave",
  "reason": "Personal work",
  "exit_time": "2024-11-12T10:00:00Z",
  "expected_return_time": "2024-11-12T18:00:00Z",
  "emergency_contact": {
    "name": "Parent Name",
    "phone": "+919876543210"
  }
}
```

**Response:**
```json
{
  "id": 1,
  "type": "leave",
  "status": "pending",
  "reason": "Personal work",
  "exit_time": "2024-11-12T10:00:00Z",
  "expected_return_time": "2024-11-12T18:00:00Z",
  "created_at": "2024-11-11T08:00:00Z"
}
```

#### List Out-Passes
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/outpasses`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `status`: `pending|approved|rejected|expired`
- `type`: `leave|emergency_exit`
- `page`: page number
- `per_page`: items per page

#### Get Out-Pass Details
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/outpasses/{id}`

**Headers:**
```
Authorization: Bearer {token}
```

#### Cancel Out-Pass
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/outpasses/{id}/cancel`

**Headers:**
```
Authorization: Bearer {token}
```

---

## 🎫 Tickets/Requests

### Create Ticket
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/tickets`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "category": "maintenance",
  "title": "AC not working",
  "description": "AC in room 101 is not cooling properly",
  "priority": "high",
  "attachments": ["attachment_id_1", "attachment_id_2"]
}
```

### List Tickets
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/tickets`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `status`: `open|in_progress|resolved|closed`
- `category`: `maintenance|complaint|request`
- `priority`: `low|medium|high|urgent`

### Get Ticket Details
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/tickets/{id}`

**Headers:**
```
Authorization: Bearer {token}
```

### Add Comment to Ticket
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/tickets/{id}/comments`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "comment": "Still waiting for technician"
}
```

---

## 📢 Notices

### List Notices
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/notices`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `type`: `public|student|hostel`
- `page`: page number
- `per_page`: items per page

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Hostel Maintenance",
      "content": "Maintenance scheduled for this weekend",
      "type": "public",
      "published_at": "2024-11-10T08:00:00Z",
      "attachments": []
    }
  ],
  "meta": {
    "current_page": 1,
    "total": 10
  }
}
```

---

## 🏠 Room Information

### Get My Room
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/student/me`

**Headers:**
```
Authorization: Bearer {token}
```

**Response includes:**
```json
{
  "room_allocation": {
    "room": {
      "id": 1,
      "number": "101",
      "floor_code": "1",
      "hostel": {
        "id": 1,
        "name": "Boys Hostel 1"
      }
    },
    "bed": {
      "id": 1,
      "code": "A"
    },
    "effective_from": "2024-09-01",
    "effective_to": null
  }
}
```

---

## 📊 Attendance

### Get Attendance Sessions
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/attendance/sessions`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `date`: `YYYY-MM-DD`
- `status`: `pending|marked|missed`

### Get My Attendance
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/attendance/my-attendance`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `start_date`: `YYYY-MM-DD`
- `end_date`: `YYYY-MM-DD`

**Response:**
```json
{
  "total_sessions": 30,
  "attended": 25,
  "missed": 5,
  "percentage": 83.33,
  "records": [
    {
      "date": "2024-11-11",
      "status": "present",
      "marked_at": "2024-11-11T08:30:00Z"
    }
  ]
}
```

---

## 🏃 Sports

### List Sports Activities
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/sports/activities`

**Headers:**
```
Authorization: Bearer {token}
```

### Register for Activity
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/sports/activities/{id}/register`

**Headers:**
```
Authorization: Bearer {token}
```

### My Sports Registrations
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/sports/my-registrations`

**Headers:**
```
Authorization: Bearer {token}
```

---

## 🧺 Laundry

### Create Laundry Request
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/laundry/requests`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "items": [
    {
      "type": "shirt",
      "quantity": 5,
      "service": "wash_and_fold"
    },
    {
      "type": "pants",
      "quantity": 3,
      "service": "wash_and_iron"
    }
  ],
  "preferred_pickup_time": "2024-11-12T10:00:00Z"
}
```

### List My Laundry Requests
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/laundry/my-requests`

**Headers:**
```
Authorization: Bearer {token}
```

---

## 👥 Guest Visits

### Create Guest Visit Request
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/visitors`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "visitor_name": "John Doe",
  "visitor_phone": "+919876543210",
  "relationship": "Friend",
  "purpose": "Visit",
  "expected_entry_time": "2024-11-12T14:00:00Z",
  "expected_exit_time": "2024-11-12T18:00:00Z"
}
```

### List My Guest Visits
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/visitors`

**Headers:**
```
Authorization: Bearer {token}
```

---

## 📎 File Uploads

### Get Presigned URL for Upload
**Endpoint:** `POST https://ktc.doceframework.com/api/v1/attachments/presign`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "filename": "document.pdf",
  "content_type": "application/pdf",
  "size": 1024000
}
```

**Response:**
```json
{
  "upload_url": "https://s3.amazonaws.com/...",
  "file_id": "uuid",
  "expires_in": 3600
}
```

---

## 🏥 Health Check

### Tenant Health Check
**Endpoint:** `GET https://ktc.doceframework.com/api/v1/healthz`

**Response:**
```json
{
  "status": "ok",
  "tenant": "KTC",
  "timestamp": "2024-11-11T12:00:00Z"
}
```

### Central Health Check
**Endpoint:** `GET https://api.doceframework.com/api/v1/healthz`

**Response:**
```json
{
  "status": "ok",
  "context": "central",
  "timestamp": "2024-11-11T12:00:00Z"
}
```

---

## 🔧 Configuration for Mobile Apps

### Flutter/Dart Example
```dart
class ApiConfig {
  static const String baseUrl = 'https://ktc.doceframework.com/api/v1';
  static const String centralUrl = 'https://api.doceframework.com/api/v1';
  
  static Map<String, String> headers(String? token) {
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }
}
```

### React Native Example
```javascript
const API_CONFIG = {
  BASE_URL: 'https://ktc.doceframework.com/api/v1',
  CENTRAL_URL: 'https://api.doceframework.com/api/v1',
  
  getHeaders: (token) => ({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  }),
};
```

### Android (Kotlin) Example
```kotlin
object ApiConfig {
    const val BASE_URL = "https://ktc.doceframework.com/api/v1"
    const val CENTRAL_URL = "https://api.doceframework.com/api/v1"
    
    fun getHeaders(token: String?): Map<String, String> {
        return mapOf(
            "Content-Type" to "application/json",
            "Accept" to "application/json"
        ) + (token?.let { mapOf("Authorization" to "Bearer $it") } ?: emptyMap())
    }
}
```

### iOS (Swift) Example
```swift
struct ApiConfig {
    static let baseURL = "https://ktc.doceframework.com/api/v1"
    static let centralURL = "https://api.doceframework.com/api/v1"
    
    static func headers(token: String?) -> [String: String] {
        var headers = [
            "Content-Type": "application/json",
            "Accept": "application/json"
        ]
        if let token = token {
            headers["Authorization"] = "Bearer \(token)"
        }
        return headers
    }
}
```

---

## ⚠️ Error Responses

All endpoints return errors in this format:

```json
{
  "message": "Error description",
  "errors": {
    "field_name": ["Error message"]
  }
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Server Error

---

## 🔒 Security Notes

1. **Always use HTTPS** - All endpoints require HTTPS
2. **Store tokens securely** - Use secure storage (Keychain/Keystore)
3. **Token expiration** - Tokens expire after 24 hours (refresh by re-login)
4. **CORS** - CORS is enabled for mobile apps
5. **Rate limiting** - API has rate limiting (100 requests/minute per IP)

---

## 📱 Test Credentials

### KTC Students (After Seeding)
- Phone: `+919876543210` - Rajesh Kumar
- Phone: `+919876543211` - Priya Sharma
- Phone: `+919876543212` - Amit Patel
- Phone: `+919876543213` - Sneha Reddy
- Phone: `+919876543214` - Vikram Singh
- Phone: `+919876543215` - Anjali Mehta
- Phone: `+919876543216` - Rahul Verma
- Phone: `+919876543217` - Kavya Nair
- Phone: `+919876543218` - Arjun Desai
- Phone: `+919876543219` - Divya Joshi

**Default Password:** `Student@123` (for web login)
**OTP (Development):** `123456`

---

## 🚀 Quick Start

1. **Get Tenants:**
   ```bash
   curl https://api.doceframework.com/api/v1/tenants
   ```

2. **Send OTP:**
   ```bash
   curl -X POST https://ktc.doceframework.com/api/v1/auth/send-otp \
     -H "Content-Type: application/json" \
     -d '{"phone": "+919876543210"}'
   ```

3. **Verify OTP:**
   ```bash
   curl -X POST https://ktc.doceframework.com/api/v1/auth/verify-otp \
     -H "Content-Type: application/json" \
     -d '{"phone": "+919876543210", "otp": "123456"}'
   ```

4. **Use Token:**
   ```bash
   curl https://ktc.doceframework.com/api/v1/auth/me \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

---

**Last Updated:** November 11, 2025
**API Version:** v1
**Base Domain:** doceframework.com


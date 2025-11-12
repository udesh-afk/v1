# KTC Student Credentials for Mobile App Testing

**Tenant:** Kaveri Tech College (KTC)  
**Total Students:** 12  
**Status:** All Active

---

## 📱 Mobile App Login Instructions

1. **Open the student mobile app**
2. **Select tenant:** KTC (Kaveri Tech College)
3. **Enter phone number** (with +91 country code)
4. **Click "Send OTP"**
5. **Enter OTP:** `123456` (development mode - works for all users)

---

## 👥 Student Credentials

### Sample Students (First 5 - Recommended for Testing)

| # | Name | Phone | Student UID | Roll No | Program | Year |
|---|------|-------|------------|---------|---------|------|
| 1 | **Pranav Kulkarni** | `+919900111001` | KTC-2025-001 | CSE-001 | B.Tech Computer Science | 2 |
| 2 | **Aditi Menon** | `+919900111002` | KTC-2025-002 | ECE-002 | B.Tech Electronics | 1 |
| 3 | **Rahul Verma** | `+919900111003` | KTC-2025-003 | ME-101 | B.Tech Mechanical | 3 |
| 4 | **Priya Sharma** | `+919876543211` | KTC-2025-0002 | KTC2024002 | B.Tech | 1 |
| 5 | **Amit Patel** | `+919876543212` | KTC-2025-0003 | KTC2024003 | B.Tech | 2 |

---

## 📋 Complete Student List

| Name | Phone | Student UID | Roll No | Program | Year |
|------|-------|------------|---------|---------|------|
| Pranav Kulkarni | `+919900111001` | KTC-2025-001 | CSE-001 | B.Tech Computer Science | 2 |
| Aditi Menon | `+919900111002` | KTC-2025-002 | ECE-002 | B.Tech Electronics | 1 |
| Rahul Verma | `+919900111003` | KTC-2025-003 | ME-101 | B.Tech Mechanical | 3 |
| Priya Sharma | `+919876543211` | KTC-2025-0002 | KTC2024002 | B.Tech | 1 |
| Amit Patel | `+919876543212` | KTC-2025-0003 | KTC2024003 | B.Tech | 2 |
| Sneha Reddy | `+919876543213` | KTC-2025-0004 | KTC2024004 | B.Tech | 2 |
| Vikram Singh | `+919876543214` | KTC-2025-0005 | KTC2024005 | B.Tech | 3 |
| Anjali Mehta | `+919876543215` | KTC-2025-0006 | KTC2024006 | B.Tech | 3 |
| Rahul Verma | `+919876543216` | KTC-2025-0007 | KTC2024007 | B.Tech | 4 |
| Kavya Nair | `+919876543217` | KTC-2025-0008 | KTC2024008 | B.Tech | 4 |
| Arjun Desai | `+919876543218` | KTC-2025-0009 | KTC2024009 | B.Tech | 1 |
| Divya Joshi | `+919876543219` | KTC-2025-0010 | KTC2024010 | B.Tech | 2 |

---

## 🔑 Quick Test Credentials

**Recommended for quick testing:**

```
Phone: +919900111001
OTP: 123456
Student: Pranav Kulkarni
```

or

```
Phone: +919876543211
OTP: 123456
Student: Priya Sharma
```

---

## 🌐 API Endpoints

**Tenant API Base URL:**
```
https://ktc.doceframework.com/api/v1/
```

**Authentication:**
- Send OTP: `POST /auth/send-otp`
- Verify OTP: `POST /auth/verify-otp`

**After Login:**
- Dashboard: `GET /dashboard`
- Profile: `GET /auth/me` or `GET /student/me`
- Gate Passes: `GET /gate-passes`
- Attendance: `GET /attendance`
- Notices: `GET /notices`
- Tickets: `GET /tickets`
- Leaves: `GET /leaves`
- Notifications: `GET /notifications`

---

## ✅ All Students Status: Active

All 12 students are active and ready for mobile app testing.

---

**Last Updated:** 2025-11-12

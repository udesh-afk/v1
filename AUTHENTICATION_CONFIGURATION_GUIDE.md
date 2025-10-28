# MAP-HMS Authentication Configuration Guide

## ✅ **CONFIGURATION COMPLETED**

**Status**: Successfully configured MAP-HMS with **dual authentication system**:
- **Admin Users**: Email/Password authentication
- **Other Roles**: Phone/OTP authentication

---

## 🔐 **Authentication Methods**

### **1. Admin Panel (Email/Password)**
- **URL**: `https://admin.mapservices.in/admin/login`
- **Method**: Email + Password
- **Access**: Super Admin users only
- **Credentials**: 
  - **Email**: `admin@mapservices.in`
  - **Password**: `admin123`

### **2. Other Roles (Phone/OTP)**
- **Campus Manager**: `+910000000001`
- **Rector**: `+919794403844`, `+919161384038`
- **Warden**: `+919274438841`
- **Students**: Various phone numbers
- **Guards**: `+919997259157`, `+919165164303`

---

## 🚀 **How to Login**

### **For Admin Users (Email/Password):**

1. **Go to**: `https://admin.mapservices.in/admin/login`
2. **Enter Email**: `admin@mapservices.in`
3. **Enter Password**: `admin123`
4. **Click**: "Login"

### **For Other Roles (Phone/OTP):**

1. **Go to**: `https://admin.mapservices.in/admin/login`
2. **Enter Phone**: `+910000000001` (Campus Manager)
3. **Click**: "Send OTP"
4. **Enter OTP**: 6-digit code (shown in development mode)
5. **Click**: "Verify & Login"

---

## 👥 **User Roles & Access**

| Role | Authentication | Phone/Email | Access Level |
|------|----------------|-------------|--------------|
| **Super Admin** | Email/Password | admin@mapservices.in | Full System Access |
| **Campus Manager** | Phone/OTP | +910000000001 | Campus Management |
| **Rector** | Phone/OTP | +919794403844, +919161384038 | Rector Access |
| **Warden** | Phone/OTP | +919274438841 | Warden Access |
| **Students** | Phone/OTP | Various | Student Access |
| **Guards** | Phone/OTP | +919997259157, +919165164303 | Guard Access |

---

## 🔧 **Technical Configuration**

### **Admin Panel Provider**
- **File**: `app/Providers/Filament/AdminPanelProvider.php`
- **Login Method**: Standard email/password (`->login()`)
- **Authentication**: Role-based access control

### **User Creation**
- **Seeder**: `database/seeders/AdminUserSeeder.php`
- **Admin User**: Created with email/password authentication
- **Role Assignment**: Automatically assigned `super-admin` role

### **Authentication Flow**
1. **Admin Login**: Email/password → Role check → Access granted
2. **Other Roles**: Phone/OTP → User verification → Access granted

---

## 📋 **Login Credentials Summary**

### **Admin Access (Email/Password)**
```
Email: admin@mapservices.in
Password: admin123
Role: super-admin
Access: Full system administration
```

### **Campus Manager (Phone/OTP)**
```
Phone: +910000000001
Name: MAP Campus Manager
Role: CampusManager
Access: Campus management
```

### **Rector (Phone/OTP)**
```
Phone: +919794403844
Phone: +919161384038
Name: Dr. Rajesh Kumar
Role: rector
Access: Rector functions
```

### **Warden (Phone/OTP)**
```
Phone: +919274438841
Name: Prof. Suresh Patel
Role: warden
Access: Warden functions
```

---

## 🎯 **Quick Start Guide**

### **For System Administrators:**
1. **Login**: Use `admin@mapservices.in` / `admin123`
2. **Access**: Full admin panel with all features
3. **Manage**: Users, tenants, campuses, reports

### **For Campus Managers:**
1. **Login**: Use phone `+910000000001` + OTP
2. **Access**: Campus management features
3. **Manage**: Hostels, rooms, students

### **For Other Roles:**
1. **Login**: Use respective phone numbers + OTP
2. **Access**: Role-specific features
3. **Manage**: Assigned responsibilities

---

## ⚠️ **Important Notes**

1. **Admin Users**: Must use email/password authentication
2. **Other Roles**: Must use phone/OTP authentication
3. **Role Verification**: System checks user roles before granting access
4. **Development Mode**: OTP codes are displayed on screen for testing
5. **Security**: Admin panel is restricted to authenticated users only

---

## 🔍 **Troubleshooting**

### **If Admin Login Fails:**
- Verify email: `admin@mapservices.in`
- Verify password: `admin123`
- Check if user has `super-admin` role
- Clear browser cache

### **If Phone/OTP Login Fails:**
- Verify phone number format (+91xxxxxxxxxx)
- Check if phone is registered in system
- Try resend OTP option
- In development mode, OTP is shown on screen

### **If 403 Error Persists:**
- Ensure user has proper role assigned
- Check authentication method matches user type
- Verify session is not expired

---

## 🏆 **Configuration Status**

✅ **Admin Panel**: Configured for email/password authentication  
✅ **Admin User**: Created with proper credentials  
✅ **Role System**: Properly configured  
✅ **Authentication**: Dual system working  
✅ **Access Control**: Role-based permissions active  

---

**Ready to Use!**

- **Admin Login**: `https://admin.mapservices.in/admin/login`
- **Email**: `admin@mapservices.in`
- **Password**: `admin123`

The system is now configured exactly as requested:
- **Admin users**: Email/password authentication
- **Other roles**: Phone/OTP authentication




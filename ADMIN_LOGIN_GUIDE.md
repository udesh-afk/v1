# MAP-HMS Admin Panel Login Guide

## 🚨 **403 Error Resolution**

**Issue**: You're getting a 403 error after login because the MAP-HMS system uses **OTP-based authentication**, not email/password login.

## 🔐 **Authentication Method**

The MAP-HMS system uses **Phone Number + OTP** authentication instead of traditional email/password login.

## 📱 **How to Login to Admin Panel**

### **Step 1: Access the Login Page**
- Go to: `https://admin.mapservices.in/admin/login`
- You'll see a phone number input field (not email)

### **Step 2: Enter Phone Number**
Use one of these **Super Admin** phone numbers:
- **Primary Super Admin**: `+910000000000` (MAP Super Admin)
- **Campus Manager**: `+910000000001` (MAP Campus Manager)

### **Step 3: Request OTP**
- Click "Send OTP" button
- The system will send a 6-digit OTP to the phone number
- **In development mode**, the OTP will be displayed on screen

### **Step 4: Enter OTP**
- Enter the 6-digit OTP code
- Click "Verify & Login"

## 👥 **Available Admin Users**

| Name | Phone | Role | Access Level |
|------|-------|------|--------------|
| MAP Super Admin | +910000000000 | SuperAdmin | Full System Access |
| MAP Campus Manager | +910000000001 | CampusManager | Campus Management |
| Dr. Rajesh Kumar | +919794403844 | rector | Rector Access |
| Dr. Rajesh Kumar | +919161384038 | rector | Rector Access |
| Prof. Suresh Patel | +919274438841 | warden | Warden Access |

## 🔧 **OTP Service Configuration**

The system uses the `FilamentOtpService` for OTP generation and verification. In development mode, the OTP is displayed on screen for testing.

## 🚀 **Quick Login Steps**

1. **Go to**: `https://admin.mapservices.in/admin/login`
2. **Enter Phone**: `+910000000000`
3. **Click**: "Send OTP"
4. **Copy OTP**: From the notification (development mode)
5. **Enter OTP**: 6-digit code
6. **Click**: "Verify & Login"

## ⚠️ **Important Notes**

- **No Email/Password**: The system doesn't use email/password authentication
- **Phone Required**: You must use a registered phone number
- **OTP Only**: Authentication is OTP-based only
- **Development Mode**: OTP is shown on screen for testing

## 🔍 **Troubleshooting**

### **If OTP doesn't arrive:**
- Check if you're using a registered phone number
- Try the resend OTP option
- In development mode, OTP is displayed on screen

### **If 403 error persists:**
- Make sure you're using a phone number with admin privileges
- Check if the user has the correct role assigned
- Verify the OTP is correct (6 digits)

### **If login fails:**
- Try a different admin phone number
- Clear browser cache and cookies
- Check if the session expired

## 📋 **Admin Panel Features**

Once logged in, you'll have access to:
- **Dashboard**: System overview and statistics
- **Tenant Management**: Create and manage tenants
- **User Management**: Manage users and roles
- **Campus Management**: Manage campuses and hostels
- **Reports**: Generate system reports
- **Settings**: System configuration

## 🎯 **Next Steps After Login**

1. **Create Tenants**: Set up tenant organizations
2. **Configure Campuses**: Add campus and hostel information
3. **Manage Users**: Create additional admin users
4. **Set Up Subdomains**: Configure tenant-specific subdomains

## 📞 **Support**

If you continue to have issues:
1. Verify you're using the correct phone number format (+91xxxxxxxxxx)
2. Check that the OTP service is working
3. Ensure the user has proper admin roles assigned

---

**Status**: ✅ **RESOLVED** - Use phone/OTP authentication  
**Login URL**: `https://admin.mapservices.in/admin/login`  
**Super Admin Phone**: `+910000000000`




# 🎯 QUICK TEST GUIDE - Campus Manager OTP Login

## ✅ Everything is Ready!

**Server:** ✅ Running on port 8000  
**Demo Data:** ✅ DEMO-COLLEGE with 150 students  
**OTP Login:** ✅ Implemented and configured  
**Documentation:** ✅ Complete

---

## 🚀 **1-Minute Test**

### **Open Browser:**
```
http://demo-college.localhost:8000/campus-manager/login
```

### **Enter Phone:**
```
+919900000002
```

### **Click:** `Send OTP`

### **Get OTP from Terminal:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
tail -5 storage/logs/laravel.log | grep "Web Panel OTP"
```

### **Enter OTP & Login**

**Done!** ✅ You should see the Campus Manager Dashboard

---

## 📋 **Test Accounts**

| Role | Phone | What to Test |
|------|-------|-------------|
| **Campus Manager** | +919900000002 | Full access (students, rooms, tickets, etc.) |
| **Rector** | +919900000003 | Out-pass approvals, analytics |
| **Super Admin** | email: super@demo.map.ac.in | http://localhost:8000/admin |

---

## 🐛 **If It Doesn't Work**

### **500 Error:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan optimize:clear
tail -50 storage/logs/laravel.log
```

### **User Not Found:**
```bash
php artisan tinker
>>> App\Models\User::where('phone', '+919900000002')->first()
```

### **No OTP in Logs:**
```bash
# Make sure you're in local environment
grep APP_ENV .env
# Should show: APP_ENV=local
```

---

## 📖 **Full Documentation**

- **OTP_LOGIN_IMPLEMENTATION_COMPLETE.md** - Complete technical details
- **READY_TO_TEST_OTP_LOGIN.md** - Detailed testing guide
- **SETUP_COMPLETE_README.md** - Initial setup summary

---

## 🎉 **What You Can Test**

After logging in as Campus Manager:

✅ Students List (150 students)
✅ Room Allocations (84 rooms)  
✅ Out-Pass Approvals (50 requests)  
✅ Tickets Management (20 tickets)  
✅ Attendance Sessions  
✅ Notices  
✅ Checklists  
✅ Reports & Exports  

---

**Start Testing! Everything is ready!** 🚀


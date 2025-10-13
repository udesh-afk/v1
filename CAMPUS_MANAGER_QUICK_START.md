# Campus Manager - Quick Start Guide

## 🚀 Access the New Features

### 1. Clear Cache
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan optimize:clear
php artisan filament:cache-components
```

### 2. Login
Navigate to: `http://localhost:8001/campus-manager`

**Demo Credentials:**
- Email: `campus@demo.map.ac.in`
- Password: `demo123`

### 3. New Navigation Items

You'll now see these new sections:

#### 📚 Student Management (NEW)
- **Students** - Full CRUD for student records

#### 📢 Communications (NEW)
- **Notices** - Create, schedule, and publish notices

#### 🎯 Add-ons (NEW - if enabled)
- **Sports Events** - Manage sports activities
- **Laundry Requests** - Oversee laundry services

#### 📊 Reports & Export (NEW)
- **Export Data** - Self-service data exports

---

## ✨ New Features Overview

### Students Resource
**What you can do:**
- ✅ View all students
- ✅ Create new student accounts
- ✅ Edit student details
- ✅ View encrypted guardian & medical info
- ✅ Activate/deactivate students
- ✅ Filter by hostel, year, gender
- ✅ Search by name, UID, roll number

**Quick Actions:**
- Click "Create" to add a new student
- Click eye icon to view details
- Click pencil to edit
- Use "Activate" or "Deactivate" buttons

### Notices Resource
**What you can do:**
- ✅ Create draft notices
- ✅ Schedule for future publication
- ✅ Publish immediately
- ✅ Upload attachments (PDF, images)
- ✅ Target specific audiences
- ✅ Send via Push + Email

**Quick Actions:**
- Click "Create" to compose notice
- Click "Publish Now" to send immediately
- Use filters to find notices

### Sports Events Resource
**What you can do:**
- ✅ Create sports events
- ✅ Set capacity and deadlines
- ✅ Track enrollments
- ✅ Manage event status
- ✅ Filter by sport type

**Quick Actions:**
- Click "Create" to add event
- Click "Enrollments" to view registrations
- Update status as needed

### Laundry Requests Resource
**What you can do:**
- ✅ View all requests
- ✅ Create manual requests
- ✅ Update request status
- ✅ Track payment info
- ✅ Filter by status/service

**Quick Actions:**
- Click "Mark Ready" when processing complete
- Click "Complete" when delivered
- Use filters to find pending requests

### Export Data Page
**What you can do:**
- ✅ Request data exports
- ✅ Choose format (CSV/Excel)
- ✅ Apply date filters
- ✅ Filter by hostel
- ✅ Track export status

**Quick Actions:**
- Select export type
- Apply filters
- Click "Request Export"
- Wait for notification

---

## 🔧 Enable Add-ons

To show Sports and Laundry resources:

```bash
# Edit .env file
FEATURE_SPORTS_ADDON=true
FEATURE_LAUNDRY_ADDON=true

# Clear config
php artisan config:clear
```

---

## 📝 Testing Checklist

### Students
- [ ] Create a test student
- [ ] Edit student details
- [ ] View student profile
- [ ] Activate student
- [ ] Search and filter

### Notices
- [ ] Create draft notice
- [ ] Schedule notice for tomorrow
- [ ] Publish notice immediately
- [ ] Upload attachment
- [ ] View published notices

### Sports (if enabled)
- [ ] Create sports event
- [ ] Set registration deadline
- [ ] View enrollments
- [ ] Update status

### Laundry (if enabled)
- [ ] View requests
- [ ] Create request
- [ ] Mark as ready
- [ ] Mark as completed

### Exports
- [ ] Request student export
- [ ] Request outpass export
- [ ] Try date filters
- [ ] Try different formats

---

## 🐛 Troubleshooting

### Navigation not showing?
```bash
php artisan optimize:clear
php artisan filament:cache-components
# Hard refresh browser (Cmd+Shift+R)
```

### Add-ons not visible?
Check `.env` file has:
```
FEATURE_SPORTS_ADDON=true
FEATURE_LAUNDRY_ADDON=true
```

### Permission errors?
Verify user has Campus Manager role:
```bash
php artisan tinker
>>> $user = User::where('email', 'campus@demo.map.ac.in')->first();
>>> $user->hasRole('Campus Manager');
```

### Form not saving?
- Check validation errors (red text below fields)
- Check browser console for JavaScript errors
- Check Laravel logs: `tail -f storage/logs/laravel.log`

---

## 📚 Documentation

- **Implementation Details:** `/CAMPUS_MANAGER_IMPLEMENTATION_COMPLETE.md`
- **PRD:** `/prd_v_1_1.md`
- **User Stories:** `/user_stories_v_1_1.md`
- **API Spec:** `/api_spec_v_1_1.md`

---

## 🎯 What's Next?

1. **Test all features** using checklist above
2. **Enable add-ons** if needed
3. **Create demo data** for UAT
4. **Configure integrations** (Push, Email, S3)
5. **Review export queue** implementation

---

## 📞 Need Help?

Check the detailed implementation document for:
- File structure
- Technical details
- Integration points
- Known limitations

---

**Happy testing! 🚀**


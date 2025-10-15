# ✅ Local Setup Complete - Final Steps

## 🎉 What's Been Done

✅ **Fixed encrypted field migration** - Changed `jsonb` to `text` for encrypted fields  
✅ **Created demo data** - DEMO-COLLEGE tenant with 150 students, 10 staff, full operational data  
✅ **Started API server** - Running on http://localhost:8000  
✅ **Fixed documentation** - Corrected Rector URL in all docs and commands  
✅ **Updated commands** - `hms:demo:print-creds` now shows correct panel URLs

---

## 🔴 ACTION REQUIRED: Add Subdomain to Hosts File

**You need to complete this step manually (requires your password):**

```bash
echo "127.0.0.1 demo-college.localhost" | sudo tee -a /etc/hosts
```

Or edit manually:
```bash
sudo nano /etc/hosts
```

Add this line at the end:
```
127.0.0.1 demo-college.localhost
```

Save and exit (Ctrl+X, Y, Enter).

---

## 🌐 Access the Panels

### ✅ Super Admin Panel (Already Working)
- **URL:** http://localhost:8000/admin
- **Email:** super@demo.map.ac.in
- **Password:** demo123
- **Scope:** System-wide (no tenant context)

### ✅ Campus Manager Panel (Will Work After Hosts Edit)
- **URL:** http://demo-college.localhost:8000/campus-manager
- **Email:** campus@demo.map.ac.in
- **Password:** demo123
- **Scope:** DEMO-COLLEGE tenant only

### ✅ Rector Panel (Will Work After Hosts Edit)
- **URL:** http://demo-college.localhost:8000/campus-manager (SAME as Campus Manager!)
- **Email:** rector@demo.map.ac.in
- **Password:** demo123
- **Scope:** DEMO-COLLEGE tenant only
- **Note:** Rector uses the Campus Manager panel, not a separate panel

### ✅ Warden Panels (Will Work After Hosts Edit)
- **URL:** http://demo-college.localhost:8000/campus-manager (SAME panel)
- **Warden H1:** warden.h1@demo.map.ac.in / demo123
- **Warden H2:** warden.h2@demo.map.ac.in / demo123
- **Scope:** Tenant-specific with hostel restrictions

---

## 📊 Demo Data Summary

### Tenant: DEMO-COLLEGE
- **Code:** DEMO-COLLEGE
- **Subdomain:** demo-college.localhost
- **Add-ons:** Security ✅, Sports ✅, Laundry ✅

### Organizational Structure
- **Campus:** Main Campus (MAIN)
- **Hostels:** 2 (H1-Boys, H2-Girls)
- **Rooms:** 84 (42 per hostel)
- **Beds:** 252 (3 per room)
- **Students:** 150 (75 per hostel)
- **Staff:** 10 roles

### Operational Data
- ✅ 50 out-passes (25 approved, 15 pending, 10 late)
- ✅ 45 gate entries (30 OUT, 15 IN)
- ✅ 25 visitor records
- ✅ 2 attendance sessions (open)
- ✅ 20 tickets (mixed statuses)
- ✅ 6 published notices
- ✅ 8 laundry requests
- ✅ 1 sports event with 10 enrollments

---

## 🧪 Quick Test Steps

1. **Add the hosts entry** (see command above)

2. **Test Super Admin** (should already work):
   ```bash
   # Open in browser:
   open http://localhost:8000/admin
   # Login: super@demo.map.ac.in / demo123
   ```

3. **Test Campus Manager** (should work after hosts edit):
   ```bash
   # Open in browser:
   open http://demo-college.localhost:8000/campus-manager
   # Login: campus@demo.map.ac.in / demo123
   ```

4. **Test Rector** (should work after hosts edit):
   ```bash
   # Open in browser:
   open http://demo-college.localhost:8000/campus-manager
   # Login: rector@demo.map.ac.in / demo123
   ```

---

## 🏗️ Architecture Clarification

### Why Two Panels?

#### **Admin Panel** (`/admin`)
- **Purpose:** System-wide Super Admin operations
- **Access:** Central domains (localhost, 127.0.0.1)
- **No Tenant Context:** Manages ALL tenants
- **Who:** Super Admin only

#### **Campus Manager Panel** (`/campus-manager`)
- **Purpose:** Tenant-specific campus operations
- **Access:** Tenant subdomains (demo-college.localhost)
- **Tenant Context Required:** Works with ONE tenant at a time
- **Who:** Campus Manager, Rector, Wardens, Supervisors

### Why Does Rector Use Campus Manager Panel?

Rector is a **campus-level role**, not a system-wide role. They need:
- ✅ Tenant context (to see only THEIR campus data)
- ✅ Out-pass approval access
- ✅ Campus-wide analytics
- ✅ Hostel health monitoring

This is why Rector shares the Campus Manager panel but has **different permissions** based on their role.

---

## 🔑 All Login Credentials

| Role | Email | Password | Panel |
|------|-------|----------|-------|
| **Super Admin** | super@demo.map.ac.in | demo123 | http://localhost:8000/admin |
| **Campus Manager** | campus@demo.map.ac.in | demo123 | http://demo-college.localhost:8000/campus-manager |
| **Rector** | rector@demo.map.ac.in | demo123 | http://demo-college.localhost:8000/campus-manager |
| **Warden H1** | warden.h1@demo.map.ac.in | demo123 | http://demo-college.localhost:8000/campus-manager |
| **Warden H2** | warden.h2@demo.map.ac.in | demo123 | http://demo-college.localhost:8000/campus-manager |
| **HK Supervisor** | hk@demo.map.ac.in | demo123 | Mobile App |
| **RM Supervisor** | rm@demo.map.ac.in | demo123 | Mobile App |
| **Guard** | guard@demo.map.ac.in | demo123 | Mobile App |
| **Laundry Manager** | laundry@demo.map.ac.in | demo123 | Mobile App |
| **Sports Manager** | sports@demo.map.ac.in | demo123 | Mobile App |

---

## 🚨 Troubleshooting

### Campus Manager Panel Shows 500 Error
**Problem:** "Tenant could not be identified on domain localhost"

**Solution:** You haven't added the hosts entry yet. Run:
```bash
echo "127.0.0.1 demo-college.localhost" | sudo tee -a /etc/hosts
```

### Rector Can't See Out-Passes
**Problem:** Using wrong URL or permissions not set

**Solution:**
1. Make sure you're using: http://demo-college.localhost:8000/campus-manager
2. Login with: rector@demo.map.ac.in / demo123
3. Check the Out-Pass Requests menu item

### Panel Shows "Login Required"
**Problem:** Session expired or wrong credentials

**Solution:**
1. Clear browser cache
2. Use correct email/password from table above
3. Check you're on the correct URL for that role

---

## 📖 Helpful Commands

```bash
# Reset demo data (if needed)
cd /Users/paragmasteh/Downloads/MAP
make demo

# Print all credentials
make print-creds

# Start API server (already running)
make api

# Stop server (if needed)
# Press Ctrl+C in the terminal where server is running

# Check if server is running
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/admin/login
# Should return: 200
```

---

## ✅ Verification Checklist

After adding the hosts entry, verify:

- [ ] Super Admin panel accessible at http://localhost:8000/admin
- [ ] Can login as super@demo.map.ac.in
- [ ] Campus Manager panel accessible at http://demo-college.localhost:8000/campus-manager
- [ ] Can login as campus@demo.map.ac.in
- [ ] Can see 150 students in Students menu
- [ ] Can login as rector@demo.map.ac.in to same URL
- [ ] Rector can see Out-Pass Requests
- [ ] Rector can see pending approvals

---

## 🎓 What You Can Test

### As Super Admin:
- View all tenants (DEMO-COLLEGE and others)
- System-wide settings
- Feature flag management
- Multi-tenant analytics

### As Campus Manager:
- Students list (150 students)
- Room allocations (84 rooms, bed availability)
- Tickets (20 tickets, assign/update)
- Out-passes (50 requests, approve/decline)
- Notices (create, schedule, target)
- Reports and exports

### As Rector:
- Out-pass approval queue (15 pending)
- Campus-wide analytics
- Hostel health dashboard
- Incident timeline
- Approval history

---

## 🚀 Ready to Go!

Once you add the hosts entry, everything is set up and ready for local development and testing!

**Next Steps:**
1. Add the hosts entry (requires password)
2. Test all three panels
3. Explore the demo data
4. Start building features! 🎉


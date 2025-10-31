# DNS Configuration Guide for MAP-HMS

**Generated**: October 28, 2025  
**Domain**: mapservices.in  
**AWS IP**: 13.60.92.37

---

## 🎯 Current DNS Status

### ✅ Correctly Configured
| Record Type | Name | Target | Status | Purpose |
|------------|------|--------|--------|---------|
| A | admin | 13.60.92.37 | ✅ Good | Super Admin Panel |
| A | api | 13.60.92.37 | ✅ Good | API Endpoints |
| A | * (wildcard) | 13.60.92.37 | ✅ Good | Tenant Subdomains |

### ⚠️ Missing / Needs Attention
| Record Type | Name | Target | Status | Purpose |
|------------|------|--------|--------|---------|
| A | app | 13.60.92.37 | ⚠️ Missing | Main Application |
| A | @ (root) | 13.60.92.37 | 💡 Optional | Root domain redirect |

---

## 🔧 Recommended DNS Configuration

### Complete DNS Setup

Add these records to your Cloudflare DNS:

```
Type    Name    Content         Proxy Status    TTL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
A       @       13.60.92.37     Proxied         Auto
A       app     13.60.92.37     Proxied         Auto
A       admin   13.60.92.37     Proxied         Auto
A       api     13.60.92.37     Proxied         Auto
A       *       13.60.92.37     Proxied         Auto
```

---

## 📊 How Your Domains Will Work

### Central Domains (Super Admin & API)
These domains access the central/super admin panel:

```
✅ https://admin.mapservices.in   → Super Admin Panel (Filament)
✅ https://api.mapservices.in     → API Endpoints
⚠️ https://app.mapservices.in     → Main Application (NEEDS DNS RECORD)
🔧 https://mapservices.in         → Root (recommended to add)
```

### Tenant Subdomains (Multi-Tenancy)
Each college/institution gets their own subdomain via the wildcard (*):

```
✅ https://jnu.mapservices.in       → JNU's Hostel Management
✅ https://iit-delhi.mapservices.in → IIT Delhi's System
✅ https://demo-college.mapservices.in → Demo College
✅ https://[any-tenant].mapservices.in → Automatically works!
```

**The wildcard (*) handles ALL tenant subdomains automatically!**

---

## 🚀 Step-by-Step: Add Missing DNS Records

### Step 1: Add `app.mapservices.in` (Required)

1. Go to Cloudflare Dashboard
2. Select your domain: `mapservices.in`
3. Click **DNS** (left sidebar)
4. Click **Add record** button
5. Fill in:
   - **Type**: `A`
   - **Name**: `app`
   - **IPv4 address**: `13.60.92.37`
   - **Proxy status**: `Proxied` (orange cloud)
   - **TTL**: `Auto`
6. Click **Save**

### Step 2: Add Root Domain (Optional but Recommended)

1. Click **Add record** again
2. Fill in:
   - **Type**: `A`
   - **Name**: `@` (this is the root domain)
   - **IPv4 address**: `13.60.92.37`
   - **Proxy status**: `Proxied` (orange cloud)
   - **TTL**: `Auto`
3. Click **Save**

---

## ✅ Final DNS Configuration

After adding the missing records, your complete setup should be:

```
┌─────────┬───────┬─────────────┬──────────┬─────┐
│ Type    │ Name  │ Content     │ Proxy    │ TTL │
├─────────┼───────┼─────────────┼──────────┼─────┤
│ A       │ @     │ 13.60.92.37 │ Proxied  │ Auto│ ← Root domain
│ A       │ app   │ 13.60.92.37 │ Proxied  │ Auto│ ← Main app (MISSING!)
│ A       │ admin │ 13.60.92.37 │ Proxied  │ Auto│ ✅ Already set
│ A       │ api   │ 13.60.92.37 │ Proxied  │ Auto│ ✅ Already set
│ A       │ *     │ 13.60.92.37 │ Proxied  │ Auto│ ✅ Already set
└─────────┴───────┴─────────────┴──────────┴─────┘
```

---

## 🔍 Testing Your DNS

### After Adding Records

Wait 2-5 minutes for DNS propagation, then test:

**Test from Command Line:**
```bash
# Test each domain
dig admin.mapservices.in +short
dig api.mapservices.in +short
dig app.mapservices.in +short
dig mapservices.in +short
dig jnu.mapservices.in +short

# Should all return: 13.60.92.37 (or Cloudflare proxy IPs)
```

**Test from Browser:**
```
https://admin.mapservices.in   → Should load admin panel
https://api.mapservices.in     → Should show API response
https://app.mapservices.in     → Should load main app (after DNS added)
```

---

## 🎯 Understanding Multi-Tenancy DNS

### How Wildcard Works

The wildcard (`*.mapservices.in`) is **magic** for your multi-tenancy setup:

```
User visits: https://jnu.mapservices.in
     ↓
Cloudflare DNS: "* record exists, point to 13.60.92.37"
     ↓
AWS Server: Receives request with Host: jnu.mapservices.in
     ↓
Laravel Tenancy: Identifies tenant by subdomain "jnu"
     ↓
Switches to JNU's database
     ↓
Shows JNU's hostel management system
```

**Every tenant automatically gets their own subdomain without adding DNS records!**

---

## 🛡️ Cloudflare Proxy Benefits

All records are set to **"Proxied"** (orange cloud):

### Benefits:
✅ **DDoS Protection** - Cloudflare absorbs attacks  
✅ **SSL/TLS** - Free SSL certificates  
✅ **CDN** - Faster global access  
✅ **Caching** - Improved performance  
✅ **Firewall** - Web Application Firewall  
✅ **Analytics** - Traffic insights  
✅ **Hide Real IP** - Your 13.60.92.37 is hidden  

### Keep Proxied ON for:
- admin.mapservices.in ✅
- api.mapservices.in ✅
- app.mapservices.in ✅
- *.mapservices.in ✅

---

## 📋 Verification Checklist

After adding missing DNS records:

- [ ] `app.mapservices.in` A record added
- [ ] `@` (root) A record added (optional)
- [ ] Wait 5 minutes for DNS propagation
- [ ] Test `dig app.mapservices.in +short`
- [ ] Browse to `https://app.mapservices.in`
- [ ] Update AWS `.env` file if needed
- [ ] Clear Laravel caches
- [ ] Test tenant subdomain (e.g., demo.mapservices.in)

---

## 🔧 Update AWS Configuration

After adding DNS records, you may need to update your AWS `.env`:

**Current (from aws-env-config.txt):**
```bash
APP_URL=http://13.60.92.37
```

**Should be updated to:**
```bash
APP_URL=https://app.mapservices.in
```

**To update on AWS:**
```bash
# SSH into AWS
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Edit .env file
cd /var/www/map-hms
sudo nano .env

# Change APP_URL=http://13.60.92.37
# To:     APP_URL=https://app.mapservices.in

# Clear config cache
sudo docker exec map-hms-app php artisan config:clear

# Restart container
sudo docker restart map-hms-app
```

---

## 🎯 Expected URL Structure After Setup

### For Super Admins:
```
https://admin.mapservices.in/admin     → Super Admin Dashboard
https://api.mapservices.in/api/v1      → API Endpoints
https://app.mapservices.in             → Main Application
```

### For Tenants (Colleges/Institutions):
```
https://jnu.mapservices.in             → JNU System
https://iit-delhi.mapservices.in       → IIT Delhi System
https://demo-college.mapservices.in    → Demo College
```

### For Students/Staff:
```
https://[college-code].mapservices.in/login        → Login page
https://[college-code].mapservices.in/dashboard    → Student/Staff dashboard
```

---

## 📝 Summary

### Current Status:
- ✅ 3 out of 5 records configured
- ⚠️ 1 critical missing (app.mapservices.in)
- 💡 1 optional missing (root domain)

### Action Required:
1. **Add** `app.mapservices.in` A record → 13.60.92.37
2. **Add** `@` (root) A record → 13.60.92.37 (optional)
3. **Wait** 5 minutes for DNS propagation
4. **Test** all domains work
5. **Update** AWS `.env` with proper APP_URL

### After Completion:
- ✅ All central domains working
- ✅ All tenant subdomains working automatically
- ✅ SSL certificates via Cloudflare
- ✅ Production-ready DNS setup

---

**Last Updated**: October 28, 2025  
**Status**: Requires 1 critical DNS record  
**Time to Fix**: 5 minutes


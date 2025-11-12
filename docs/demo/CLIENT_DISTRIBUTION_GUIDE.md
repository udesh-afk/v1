# Client Demo Distribution Guide

**Purpose:** How to share the staff app demo APK and access credentials with clients

## 📦 What to Share with Clients

1. **APK File** - The staff app installation file
2. **QR Codes** - One QR code per role for instant authentication
3. **Quick Start Guide** - Simple instructions for clients
4. **Role Descriptions** - What each role can do

## 🚀 Step 1: Generate QR Codes

### Automated QR Code Generation

```bash
# Generate tokens and QR codes for all roles
cd /Users/paragmasteh/Downloads/MAP
node scripts/generate-demo-tokens.js \
  --tenant STXAV \
  --hmac-secret f42dd73a726c79b9650e77ddf75c29432d81511ca9e017d03dd01c0b1347bb7b \
  --api https://stxaviers.mapservices.in > demo-tokens.json

# Generate QR codes (requires qrcode-terminal or online service)
node scripts/generate-qr-codes.js demo-tokens.json
```

### Manual QR Code Generation

1. **Get deep links** from token generation script
2. **Use online QR generator:**
   - https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=DEEP_LINK
   - https://www.qr-code-generator.com/
   - https://qr-code-generator.com/

3. **Download QR codes** for each role

## 📱 Step 2: Prepare APK for Distribution

### Option A: Direct APK Share (Recommended for Quick Demos)

```bash
# Locate the APK
cd /Users/paragmasteh/Downloads/MAP/mobile/android
APK_PATH="./app/build/outputs/apk/staff/release/app-staff-release.apk"

# Copy to a shareable location
cp "$APK_PATH" ~/Desktop/MAP-Staff-App-Demo.apk

# Or upload to cloud storage (Google Drive, Dropbox, etc.)
```

### Option B: Internal Testing Track (Google Play)

1. **Upload to Google Play Console:**
   - Go to Google Play Console
   - Select your app → Testing → Internal testing
   - Upload APK
   - Add testers (client emails)
   - Share testing link

2. **Benefits:**
   - Automatic updates
   - Easy distribution
   - Professional appearance

## 📄 Step 3: Create Client Package

### Package Structure

```
MAP-Staff-Demo/
├── README.md (Quick start guide)
├── MAP-Staff-App-Demo.apk
├── QR-Codes/
│   ├── Campus-Manager.png
│   ├── Rector.png
│   ├── Warden.png
│   ├── Guard.png
│   ├── HK-Supervisor.png
│   ├── RM-Supervisor.png
│   ├── Laundry-Manager.png
│   └── Sports-Manager.png
└── Role-Guide.pdf
```

## 🔗 Step 4: Distribution Methods

### Method 1: Email Package (Small Teams)

```bash
# Create zip package
cd ~/Desktop
zip -r MAP-Staff-Demo.zip MAP-Staff-Demo/

# Email the zip file
# Include instructions in email body
```

### Method 2: Cloud Storage (Recommended)

**Google Drive / Dropbox / OneDrive:**

1. Upload the entire `MAP-Staff-Demo/` folder
2. Share folder link with clients
3. Set permissions: "Anyone with link can view"

**Benefits:**
- Easy updates (replace files in folder)
- No email size limits
- Professional appearance

## 📧 Step 5: Client Communication Template

### Email Template

```
Subject: MAP HMS Staff App - Demo Access

Dear [Client Name],

Thank you for your interest in MAP HMS! I'm excited to share our staff app demo with you.

WHAT'S INCLUDED:
✅ Staff app APK (Android)
✅ Instant login via QR codes (no password needed)
✅ Access to all 8 staff roles
✅ Sample data from St. Xavier's College

QUICK START:
1. Download and install the APK from the link below
2. Open the app
3. Scan any QR code to instantly log in as that role
4. Explore the features!

ACCESS LINK:
[Share your Google Drive/Dropbox link here]

ROLES AVAILABLE:
- Campus Manager - Full admin access
- Rector - College dashboard
- Warden - Hostel management
- Security Guard - Gate operations
- HK Supervisor - Housekeeping
- RM Supervisor - Room maintenance
- Laundry Manager - Laundry services
- Sports Manager - Sports facilities

DEMO DURATION:
Tokens are valid for 2 hours. If you need extended access, please let me know.

SUPPORT:
If you have any questions or need assistance, feel free to reach out.

Best regards,
[Your Name]
```

## ✅ Quick Checklist

- [ ] APK built and tested
- [ ] QR codes generated for all roles
- [ ] README.md created with clear instructions
- [ ] Package uploaded to cloud storage
- [ ] Share link tested
- [ ] Email template prepared
- [ ] Support contact information included

---

**Your demo package is ready to share!** 🎉


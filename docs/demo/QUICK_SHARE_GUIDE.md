# Quick Guide: Sharing Demo with Clients

## ✅ Package Created Successfully!

Your client demo package is ready at: `~/Desktop/MAP-Staff-Demo/`

## 📦 What's Included

1. **MAP-Staff-App-Demo.apk** - The app installation file
2. **QR-Codes/README.md** - QR code generation URLs for each role
3. **README.md** - Client instructions
4. **demo-tokens.json** - Token data (for reference)

## 🚀 Quick Steps to Share

### Step 1: Generate QR Codes

Open `QR-Codes/README.md` and use the URLs provided to generate QR codes:

1. Copy the QR Code URL for each role
2. Paste in browser to generate QR code
3. Right-click → Save image
4. Save as `Campus-Manager.png`, `Rector.png`, etc. in `QR-Codes/` folder

**Or use this quick command:**
```bash
# For each role, open the URL in browser and save the QR code
open "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=DEEP_LINK"
```

### Step 2: Upload to Cloud Storage

**Google Drive (Recommended):**
1. Go to Google Drive
2. Create folder: "MAP HMS Staff Demo"
3. Upload entire `MAP-Staff-Demo/` folder
4. Right-click folder → Share → "Anyone with link can view"
5. Copy share link

**Dropbox:**
1. Upload folder to Dropbox
2. Right-click → Share → Copy link
3. Set permissions: "Anyone with the link can view"

### Step 3: Send Email to Client

Use this template:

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
[Paste your Google Drive/Dropbox link here]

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

## 📱 Alternative: Direct APK Share

If you just want to share the APK quickly:

```bash
# Upload APK to cloud storage
# Share link directly
# Provide QR codes separately
```

## 🔄 Regenerating Tokens

If tokens expire (2 hours), regenerate:

```bash
cd /Users/paragmasteh/Downloads/MAP
./scripts/prepare-client-package.sh
```

This will create fresh tokens and update the package.

## ✅ Checklist

- [x] Package created
- [ ] QR codes generated and added to QR-Codes/ folder
- [ ] Package uploaded to cloud storage
- [ ] Share link tested
- [ ] Email sent to client
- [ ] Support contact information updated in README.md

---

**Your demo is ready to share!** 🎉


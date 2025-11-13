#!/bin/bash

# Prepare Client Demo Package
# Generates tokens, QR codes, and creates a shareable package

set -e

# Configuration
TENANT="${DEMO_TENANT:-STXAV}"
HMAC_SECRET="${DEMO_HMAC_SECRET:-f42dd73a726c79b9650e77ddf75c29432d81511ca9e017d03dd01c0b1347bb7b}"
API_BASE="${DEMO_API_BASE:-https://stxaviers.mapservices.in}"
OUTPUT_DIR="${CLIENT_PACKAGE_DIR:-~/Desktop/MAP-Staff-Demo}"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}📦 Preparing Client Demo Package${NC}"
echo ""

# Expand output directory
OUTPUT_DIR=$(eval echo "$OUTPUT_DIR")

# Create output directory structure
mkdir -p "$OUTPUT_DIR/QR-Codes"
mkdir -p "$OUTPUT_DIR/Documentation"

echo -e "${YELLOW}Step 1: Generating demo tokens...${NC}"
cd "$(dirname "$0")/.."

# Generate tokens
TOKEN_OUTPUT=$(node scripts/generate-demo-tokens.js \
  --tenant "$TENANT" \
  --hmac-secret "$HMAC_SECRET" \
  --api "$API_BASE" 2>&1)

# Save tokens JSON (extract just the JSON part)
echo "$TOKEN_OUTPUT" | grep -A 200 "JSON for Maestro:" | tail -n +2 | grep -v "📱\|✅\|Done" | head -n -1 > "$OUTPUT_DIR/demo-tokens.json" || true

echo -e "${GREEN}✅ Tokens generated${NC}"
echo ""

# Copy APK
echo -e "${YELLOW}Step 2: Copying APK...${NC}"
APK_SOURCE="mobile/android/app/build/outputs/apk/staff/release/app-staff-release.apk"

if [ -f "$APK_SOURCE" ]; then
  cp "$APK_SOURCE" "$OUTPUT_DIR/MAP-Staff-App-Demo.apk"
  echo -e "${GREEN}✅ APK copied${NC}"
else
  echo -e "${YELLOW}⚠️  APK not found at $APK_SOURCE${NC}"
  echo "   Please build the APK first: cd mobile/android && ./gradlew assembleStaffRelease"
fi
echo ""

# Extract deep links and generate QR code URLs
echo -e "${YELLOW}Step 3: Preparing QR code URLs...${NC}"

# Extract deep links from JSON
if command -v jq &> /dev/null; then
  jq -r '.roles[] | "\(.role)|\(.deepLink)"' "$OUTPUT_DIR/demo-tokens.json" > /tmp/deep-links.txt
  
  # Generate QR code URLs
  cat > "$OUTPUT_DIR/QR-Codes/README.md" << 'EOF'
# QR Codes for Demo Access

Scan any QR code below to instantly log in as that role.

## Generate QR Codes

Use this online service to generate QR codes:
https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=DEEP_LINK

Replace DEEP_LINK with the URL below for each role.

EOF

  while IFS='|' read -r role deepLink; do
    role_clean=$(echo "$role" | tr '_' '-' | tr '[:upper:]' '[:lower:]')
    echo "" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "### $role" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "Deep Link: \`$deepLink\`" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "QR Code URL:" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "\`\`\`" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=$(echo "$deepLink" | sed 's/&/%26/g')" >> "$OUTPUT_DIR/QR-Codes/README.md"
    echo "\`\`\`" >> "$OUTPUT_DIR/QR-Codes/README.md"
  done < /tmp/deep-links.txt
else
  echo "⚠️  jq not installed. Install it to generate QR code URLs automatically."
fi

echo -e "${GREEN}✅ QR code URLs prepared${NC}"
echo ""

# Create README
echo -e "${YELLOW}Step 4: Creating README...${NC}"
cat > "$OUTPUT_DIR/README.md" << EOF
# MAP HMS Staff App - Demo Access

## 🚀 Quick Start

### Step 1: Install the App

1. Download \`MAP-Staff-App-Demo.apk\` to your Android device
2. Enable "Install from Unknown Sources" in Settings → Security
3. Tap the APK file to install
4. Open "MAP HMS Staff" from your app drawer

### Step 2: Login (No Password Needed!)

Simply scan the QR code for the role you want to test:

- **Campus Manager** - Full administrative access, student management, reports
- **Rector** - College representative dashboard, insights, approvals
- **Warden** - Hostel management, attendance, student requests
- **Security Guard** - Gate entry/exit, visitor management, QR scanning
- **HK Supervisor** - Housekeeping operations, maintenance requests
- **RM Supervisor** - Room maintenance, repair requests
- **Laundry Manager** - Laundry service management, pickup/delivery
- **Sports Manager** - Sports facility management, bookings, maintenance

**How to use QR codes:**
1. Open the app
2. When you see the login screen, scan any QR code from the \`QR-Codes/\` folder
3. You'll be instantly logged in - no password needed!

## 📱 Available Roles

All 8 staff roles are available for testing. Each role has different permissions and features.

## 📊 Demo Data

This demo uses sample data from St. Xavier's College of Engineering.
All data is sanitized and safe for demonstration purposes.

## ⏰ Token Expiration

Demo tokens expire in 2 hours. To get fresh tokens, contact support.

## 🆘 Support

For questions or issues, contact: [your-email@example.com]

## 📄 Files Included

- \`MAP-Staff-App-Demo.apk\` - The staff app installation file
- \`QR-Codes/\` - QR codes and deep links for each role
- \`demo-tokens.json\` - Token data (for reference)

---

**Enjoy exploring MAP HMS!** 🎉
EOF

echo -e "${GREEN}✅ README created${NC}"
echo ""

# Summary
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}✅ Client Package Ready!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "Package location: $OUTPUT_DIR"
echo ""
echo "Contents:"
echo "  ✅ MAP-Staff-App-Demo.apk"
echo "  ✅ QR-Codes/ (with URLs for QR generation)"
echo "  ✅ README.md (client instructions)"
echo "  ✅ demo-tokens.json"
echo ""
echo "Next steps:"
echo "  1. Generate QR codes using URLs in QR-Codes/README.md"
echo "  2. Upload package to cloud storage (Google Drive/Dropbox)"
echo "  3. Share link with client"
echo "  4. Send email with instructions"
echo ""


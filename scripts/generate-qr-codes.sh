#!/bin/bash

# Quick QR Codes Generator
# Generates HTML page with all QR codes using production URLs

cd "$(dirname "$0")/.."

TENANT="${DEMO_TENANT:-STXAV}"
HMAC_SECRET="${DEMO_HMAC_SECRET:-f42dd73a726c79b9650e77ddf75c29432d81511ca9e017d03dd01c0b1347bb7b}"
OUTPUT_FILE="${QR_HTML_OUTPUT:-~/Desktop/MAP-Staff-Demo-QR-Codes.html}"

OUTPUT_FILE=$(eval echo "$OUTPUT_FILE")

echo "🔐 Generating QR codes with production URLs..."

node scripts/generate-demo-tokens.js \
  --tenant "$TENANT" \
  --hmac-secret "$HMAC_SECRET" \
  --api "https://stxaviers.mapservices.in" 2>&1 | python3 << 'PYTHON' > "$OUTPUT_FILE"
import sys
import json
import re
import urllib.parse

content = sys.stdin.read()
match = re.search(r'JSON for Maestro:.*?(\{.*\})', content, re.DOTALL)
if not match:
    sys.exit(1)

json_str = match.group(1).strip()
json_str = json_str.split('📱')[0].strip()
json_str = json_str.split('✅')[0].strip()
data = json.loads(json_str)

role_names = {
    'campus_manager': 'Campus Manager',
    'rector': 'Rector',
    'warden': 'Warden',
    'guard': 'Security Guard',
    'hk_supervisor': 'HK Supervisor',
    'rm_supervisor': 'RM Supervisor',
    'laundry_manager': 'Laundry Manager',
    'sports_manager': 'Sports Manager'
}

print('''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MAP HMS Staff App - QR Codes</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 {
            text-align: center;
            color: #333;
            margin-bottom: 10px;
            font-size: 2.5em;
        }
        .subtitle {
            text-align: center;
            color: #666;
            margin-bottom: 40px;
        }
        .instructions {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin-bottom: 40px;
            border-radius: 8px;
        }
        .instructions h2 { color: #333; margin-bottom: 15px; }
        .instructions ol { margin-left: 20px; line-height: 1.8; }
        .instructions li { margin-bottom: 10px; color: #555; }
        .qr-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 30px;
            margin-top: 40px;
        }
        .qr-card {
            background: #fff;
            border: 2px solid #e9ecef;
            border-radius: 15px;
            padding: 25px;
            text-align: center;
            transition: transform 0.3s, box-shadow 0.3s;
        }
        .qr-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            border-color: #667eea;
        }
        .qr-card h3 {
            color: #333;
            margin-bottom: 15px;
            font-size: 1.2em;
        }
        .qr-code img {
            width: 200px;
            height: 200px;
            border: 3px solid #f0f0f0;
            border-radius: 10px;
            padding: 10px;
            background: white;
        }
        .copy-btn {
            background: #667eea;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 10px;
            font-size: 0.9em;
        }
        .copy-btn:hover { background: #5568d3; }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e9ecef;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 MAP HMS Staff App</h1>
        <p class="subtitle">QR Codes for Instant Demo Access</p>
        
        <div class="instructions">
            <h2>📱 How to Use</h2>
            <ol>
                <li><strong>Install the App:</strong> Download and install <code>MAP-Staff-App-Demo.apk</code></li>
                <li><strong>Open the App:</strong> Launch "MAP HMS Staff"</li>
                <li><strong>Scan QR Code:</strong> Scan any QR code below to instantly log in</li>
                <li><strong>No Password Needed!</strong> You'll be logged in immediately</li>
            </ol>
        </div>

        <div class="qr-grid">''')

for role_data in data.get('roles', []):
    role = role_data['role']
    deep_link = role_data['deepLink']
    role_name = role_names.get(role, role.replace('_', ' ').title())
    encoded_link = urllib.parse.quote(deep_link, safe='')
    qr_url = f'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={encoded_link}'
    deep_link_escaped = deep_link.replace("'", "\\'")
    
    print(f'''            <div class="qr-card">
                <h3>{role_name}</h3>
                <div class="qr-code">
                    <img src="{qr_url}" alt="{role_name}" />
                </div>
                <button class="copy-btn" onclick="navigator.clipboard.writeText('{deep_link_escaped}').then(() => alert('Deep link copied!'))">Copy Deep Link</button>
            </div>''')

print('''        </div>

        <div class="footer">
            <p><strong>Demo Data:</strong> St. Xavier's College of Engineering</p>
            <p><strong>Token Expiration:</strong> 2 hours</p>
            <p><strong>Support:</strong> Contact for extended access</p>
        </div>
    </div>

    <script>
        function copyToClipboard(text) {
            navigator.clipboard.writeText(text).then(() => alert('Copied!'));
        }
    </script>
</body>
</html>''')
PYTHON

echo ""
echo "✅ QR Codes HTML page created!"
echo ""
echo "📄 File location: $OUTPUT_FILE"
echo ""
echo "🌐 To share with clients:"
echo "   1. Upload this HTML file to:"
echo "      - Google Drive (share link)"
echo "      - Dropbox (share link)"
echo "      - GitHub Pages (free)"
echo "      - Your web server"
echo ""
echo "   2. Share the link with your client"
echo "   3. They can open it in any browser and scan QR codes"
echo ""
echo "💡 Tip: The QR codes use production URLs and will work immediately!"


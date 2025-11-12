#!/bin/bash

# Generate QR Codes HTML Page with Production URLs
# Creates an HTML page with all QR codes embedded

set -e

TENANT="${DEMO_TENANT:-STXAV}"
HMAC_SECRET="${DEMO_HMAC_SECRET:-f42dd73a726c79b9650e77ddf75c29432d81511ca9e017d03dd01c0b1347bb7b}"
API_BASE="${DEMO_API_BASE:-https://stxaviers.mapservices.in}"
OUTPUT_FILE="${QR_HTML_OUTPUT:-~/Desktop/MAP-Staff-Demo-QR-Codes.html}"

# Expand output file path
OUTPUT_FILE=$(eval echo "$OUTPUT_FILE")

echo "🔐 Generating demo tokens and QR codes..."

cd "$(dirname "$0")/.."

# Generate tokens and create HTML using Python
node scripts/generate-demo-tokens.js \
  --tenant "$TENANT" \
  --hmac-secret "$HMAC_SECRET" \
  --api "$API_BASE" 2>&1 | python3 << 'PYTHON_SCRIPT' > "$OUTPUT_FILE"
import sys
import json
import re
import urllib.parse

content = sys.stdin.read()

# Find JSON section
match = re.search(r'JSON for Maestro:.*?(\{.*\})', content, re.DOTALL)
if not match:
    print("Error: Could not find JSON data", file=sys.stderr)
    sys.exit(1)

json_str = match.group(1).strip()
json_str = json_str.split('📱')[0].strip()
json_str = json_str.split('✅')[0].strip()

try:
    data = json.loads(json_str)
except Exception as e:
    print(f"Error parsing JSON: {e}", file=sys.stderr)
    sys.exit(1)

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

# Generate HTML
html = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MAP HMS Staff App - QR Codes for Demo Access</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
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
            color: #333;
            text-align: center;
            margin-bottom: 10px;
            font-size: 2.5em;
        }
        .subtitle {
            text-align: center;
            color: #666;
            margin-bottom: 40px;
            font-size: 1.1em;
        }
        .instructions {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin-bottom: 40px;
            border-radius: 8px;
        }
        .instructions h2 {
            color: #333;
            margin-bottom: 15px;
            font-size: 1.3em;
        }
        .instructions ol {
            margin-left: 20px;
            line-height: 1.8;
        }
        .instructions li {
            margin-bottom: 10px;
            color: #555;
        }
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
        .qr-code {
            margin: 20px 0;
        }
        .qr-code img {
            width: 200px;
            height: 200px;
            border: 3px solid #f0f0f0;
            border-radius: 10px;
            padding: 10px;
            background: white;
        }
        .deep-link {
            font-size: 0.85em;
            color: #666;
            word-break: break-all;
            margin-top: 15px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
            font-family: monospace;
            display: none;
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
            transition: background 0.3s;
        }
        .copy-btn:hover {
            background: #5568d3;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e9ecef;
            color: #666;
        }
        @media print {
            body {
                background: white;
            }
            .container {
                box-shadow: none;
            }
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
                <li><strong>Install the App:</strong> Download and install <code>MAP-Staff-App-Demo.apk</code> on your Android device</li>
                <li><strong>Open the App:</strong> Launch "MAP HMS Staff" from your app drawer</li>
                <li><strong>Scan QR Code:</strong> When you see the login screen, scan any QR code below</li>
                <li><strong>Instant Login:</strong> You'll be logged in immediately - no password needed!</li>
            </ol>
        </div>

        <div class="qr-grid">
'''

for role_data in data.get('roles', []):
    role = role_data['role']
    deep_link = role_data['deepLink']
    role_name = role_names.get(role, role.replace('_', ' ').title())
    
    # URL encode for QR code API
    encoded_link = urllib.parse.quote(deep_link, safe='')
    qr_url = f'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={encoded_link}'
    
    # Escape quotes for HTML
    deep_link_escaped = deep_link.replace("'", "\\'")
    
    html += f'''            <div class="qr-card">
                <h3>{role_name}</h3>
                <div class="qr-code">
                    <img src="{qr_url}" alt="QR Code for {role_name}" />
                </div>
                <button class="copy-btn" onclick="copyToClipboard('{deep_link_escaped}')">Copy Deep Link</button>
                <div class="deep-link" id="link-{role}">{deep_link}</div>
            </div>
'''

html += '''        </div>

        <div class="footer">
            <p><strong>Demo Data:</strong> St. Xavier's College of Engineering</p>
            <p><strong>Token Expiration:</strong> 2 hours</p>
            <p><strong>Support:</strong> Contact for extended access or questions</p>
        </div>
    </div>

    <script>
        function copyToClipboard(text) {
            navigator.clipboard.writeText(text).then(function() {
                alert('Deep link copied to clipboard!');
            }, function(err) {
                // Fallback for older browsers
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                alert('Deep link copied to clipboard!');
            });
        }
    </script>
</body>
</html>
'''

print(html)
PYTHON_SCRIPT

echo ""
echo "✅ QR Codes HTML page created: $OUTPUT_FILE"
echo ""
echo "📄 Open this file in your browser:"
echo "   open $OUTPUT_FILE"
echo ""
echo "🌐 Or share this file via:"
echo "   - Upload to Google Drive/Dropbox and share link"
echo "   - Upload to GitHub Pages (free hosting)"
echo "   - Upload to your web server"
echo ""
echo "🔗 Direct file path:"
echo "   file://$OUTPUT_FILE"

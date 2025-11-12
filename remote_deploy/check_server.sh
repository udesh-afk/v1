#!/bin/bash

# SERVER DIRECTORY CHECK SCRIPT
echo "🔍 CHECKING CONTABO SERVER DIRECTORY STRUCTURE"
echo "=============================================="

echo "📂 Current directory: $(pwd)"
echo ""

echo "📂 Root directory contents:"
ls -la /
echo ""

echo "📂 Var directory contents:"
ls -la /var/ 2>/dev/null || echo "Cannot access /var"
echo ""

echo "📂 WWW directory check:"
if [ -d "/var/www" ]; then
    echo "✅ /var/www exists"
    ls -la /var/www/
else
    echo "❌ /var/www does not exist"
fi
echo ""

echo "📂 Alternative web directories:"
for dir in /home/*/public_html /srv/www /usr/share/nginx/html /opt/*/html; do
    if [ -d "$dir" ]; then
        echo "✅ Found: $dir"
        ls -la "$dir" 2>/dev/null || echo "  (cannot list contents)"
    fi
done
echo ""

echo "🔍 Looking for Laravel projects:"
find / -maxdepth 3 -name "composer.json" -type f 2>/dev/null | head -10
echo ""

echo "🔍 Looking for Git repositories:"
find / -maxdepth 3 -name ".git" -type d 2>/dev/null | head -10
echo ""

echo "🌐 Checking web server configuration:"
if systemctl is-active --quiet nginx; then
    echo "✅ Nginx is running"
    nginx -T 2>/dev/null | grep -E "(root|server_name)" | head -10
elif systemctl is-active --quiet apache2; then
    echo "✅ Apache is running"
else
    echo "❌ No web server found running"
fi


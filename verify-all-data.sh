#!/bin/bash

echo "🔍 MAP HMS - Comprehensive Data Verification"
echo "=============================================="
echo ""

# Test 1: Verify all tenants have data
echo "📊 Test 1: Tenant Data Distribution"
echo "-----------------------------------"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sh -c 'cd /var/www/html && php artisan tinker --execute=\"
\\\$tenants = \App\Models\Tenant::whereIn(\\\\\\\"code\\\\\\\", [\\\\\\\"STXAV\\\\\\\", \\\\\\\"NITKT\\\\\\\", \\\\\\\"CHRUN\\\\\\\", \\\\\\\"ANUN\\\\\\\", \\\\\\\"DLART\\\\\\\"])->get();
foreach (\\\$tenants as \\\$t) {
    echo \\\\\\\"{\\\\\\$t->name}:\\\\\\n\\\\\\\";
    \\\$t->run(function() {
        echo \\\\\\\"  Students: \\\\\\\" . \App\Models\Student::count() . \\\\\\\"\\\\\\n\\\\\\\";
        echo \\\\\\\"  Notices: \\\\\\\" . \App\Models\Notice::count() . \\\\\\\"\\\\\\n\\\\\\\";
        echo \\\\\\\"  Tickets: \\\\\\\" . \App\Domain\Tickets\Models\Ticket::count() . \\\\\\\"\\\\\\n\\\\\\\";
        echo \\\\\\\"  Incidents: \\\\\\\" . \App\Models\Incident::count() . \\\\\\\"\\\\\\n\\\\\\\";
        echo \\\\\\\"  Gate Entries: \\\\\\\" . \App\Models\GateEntry::count() . \\\\\\\"\\\\\\n\\\\\\\";
    });
}
\"'" 2>&1 | grep -A 6 "Xavier\|Institute\|Christ\|Anna\|Delhi"

echo ""
echo "📊 Test 2: Central Database Users"
echo "----------------------------------"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sh -c 'cd /var/www/html && php artisan tinker --execute=\"
echo \\\"Total Users: \\\" . \App\Models\User::count() . \\\"\\n\\\";
echo \\\"Super Admins: \\\" . \App\Models\User::role(\\\"Super Admin\\\")->count() . \\\"\\n\\\";
echo \\\"Staff: \\\" . \App\Models\User::where(\\\"kind\\\", \\\"staff\\\")->count() . \\\"\\n\\\";
echo \\\"Students: \\\" . \App\Models\User::where(\\\"kind\\\", \\\"student\\\")->count() . \\\"\\n\\\";
\"'" 2>&1

echo ""
echo "✅ Verification Complete!"


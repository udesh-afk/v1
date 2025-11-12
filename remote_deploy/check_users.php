<?php
require_once 'bootstrap/app.php';

echo "Campus Manager and Rector users in TESTUN tenant:\n";
echo "================================================\n";

$users = DB::select('
    SELECT u.name, u.phone, r.name as role
    FROM users u
    JOIN model_has_roles mhr ON u.id = mhr.model_id
    JOIN roles r ON mhr.role_id = r.id
    WHERE r.name IN (?, ?) AND u.tenant_id = ?
', ['Campus Manager', 'Rector', '9cafbc80-85a8-4cd3-9afe-7c901390f137']);

foreach($users as $user) {
    echo $user->role . ': ' . $user->name . ' - ' . $user->phone . "\n";
}

echo "\nIf no users found, you may need to create test users through the onboarding wizard.\n";








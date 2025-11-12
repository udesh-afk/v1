<?php
require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "=== Campus Manager and Rector Users ===\n";
echo "=======================================\n";

$users = DB::table('users')
    ->join('model_has_roles', 'users.id', '=', 'model_has_roles.model_id')
    ->join('roles', 'model_has_roles.role_id', '=', 'roles.id')
    ->whereIn('roles.name', ['Campus Manager', 'Rector'])
    ->select('users.name', 'users.phone', 'roles.name as role', 'users.tenant_id')
    ->get();

if ($users->count() === 0) {
    echo "No Campus Manager or Rector users found.\n";
    echo "You may need to create users through the onboarding wizard or admin panel.\n";
} else {
    foreach ($users as $user) {
        echo $user->role . ': ' . $user->name . ' - ' . $user->phone . ' (Tenant: ' . $user->tenant_id . ")\n";
    }
}

echo "\n=== All Users in TESTUN Tenant ===\n";
echo "=================================\n";

$testunUsers = DB::table('users')
    ->where('tenant_id', '9cafbc80-85a8-4cd3-9afe-7c901390f137')
    ->select('name', 'phone', 'kind')
    ->get();

foreach ($testunUsers as $user) {
    echo $user->name . ' - ' . $user->phone . ' (' . $user->kind . ")\n";
}








<?php

require __DIR__ . '/../api/vendor/autoload.php';

$app = require __DIR__ . '/../api/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

$roles = [
    'Campus Manager' => [
        'name' => 'Campus Manager Demo',
        'email' => 'campus.manager.demo@demo.local',
        'phone' => '+919900000201',
    ],
    'Rector' => [
        'name' => 'Rector Demo',
        'email' => 'rector.demo@demo.local',
        'phone' => '+919900000202',
    ],
    'Warden' => [
        'name' => 'Warden Demo',
        'email' => 'warden.demo@demo.local',
        'phone' => '+919900000203',
    ],
    'Guard' => [
        'name' => 'Guard Demo',
        'email' => 'guard.demo@demo.local',
        'phone' => '+919900000204',
    ],
    'HK Supervisor' => [
        'name' => 'HK Supervisor Demo',
        'email' => 'hk.supervisor.demo@demo.local',
        'phone' => '+919900000205',
    ],
    'RM Supervisor' => [
        'name' => 'RM Supervisor Demo',
        'email' => 'rm.supervisor.demo@demo.local',
        'phone' => '+919900000206',
    ],
    'College Management' => [
        'name' => 'College Management Demo',
        'email' => 'college.management.demo@demo.local',
        'phone' => '+919900000207',
    ],
];

foreach ($roles as $roleName => $data) {
    /** @var \Spatie\Permission\Models\Role $role */
    $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);

    /** @var \App\Models\User $user */
    $user = User::updateOrCreate(
        ['phone' => $data['phone']],
        [
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make('Staff@123'),
            'tenant_id' => null,
            'kind' => 'staff',
            'is_map_staff' => true,
        ]
    );

    $user->syncRoles([$role]);
}

echo "Demo staff users ensured.\n";


<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Feature Flags
    |--------------------------------------------------------------------------
    |
    | Control which features are enabled in the application.
    |
    */

    'gate_device_enforcement' => env('GATE_DEVICE_ENFORCEMENT', false),
    'notices_module' => env('NOTICES_MODULE', true),
    'super_admin_staff_mgmt' => env('FEATURE_SUPER_ADMIN_STAFF_MGMT', false),
    'super_admin_reports' => env('FEATURE_SUPER_ADMIN_REPORTS', false),
    'attendance_v2' => env('FEATURE_ATTENDANCE_V2', true),
    'attendance_legacy_softkill' => env('FEATURE_ATTENDANCE_LEGACY_SOFTKILL', true),
];

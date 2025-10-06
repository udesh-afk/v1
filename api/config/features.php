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
];

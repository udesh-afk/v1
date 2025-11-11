<?php

return [
    /*
    |--------------------------------------------------------------------------
    | OTP Automation Secret
    |--------------------------------------------------------------------------
    |
    | When set, requests bearing the matching X-Automation-Secret header can
    | receive the raw OTP in responses (even in production) for automated tests.
    | Keep this value secret and rotate regularly.
    |
    */
    'automation_secret' => env('OTP_AUTOMATION_SECRET', 'automation-secret-change-me'),

    /*
    |--------------------------------------------------------------------------
    | OTP Automation Code
    |--------------------------------------------------------------------------
    |
    | Fixed OTP value returned when automation mode is enabled. Defaults to
    | "000000" but can be customised via environment variable.
    |
    */
    'automation_code' => env('OTP_AUTOMATION_CODE', '000000'),
];


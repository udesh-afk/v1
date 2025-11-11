<?php

use App\Http\Controllers\Api\V1\SendGridWebhookController;

// Webhooks do NOT require authentication (verified via signature)
Route::prefix('webhooks')->group(function () {
    // SendGrid Email Webhooks
    Route::post('/sendgrid', [SendGridWebhookController::class, 'handle']);

    // Deployment trigger (temporary - remove after use)
    Route::post('/deploy', function (\Illuminate\Http\Request $request) {
        // Simple security check
        if ($request->header('X-Deploy-Token') !== 'mapmars-deploy-2025') {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Execute deployment
        $output = shell_exec('cd /var/www/map-hms && bash /var/www/map-hms/deploy.sh 2>&1');

        return response()->json([
            'status' => 'deployment_triggered',
            'output' => $output,
            'timestamp' => now()
        ]);
    });

    // TODO: MSG91 SMS Webhooks (when needed)
    // Route::post('/msg91', [Msg91WebhookController::class, 'handle']);
});